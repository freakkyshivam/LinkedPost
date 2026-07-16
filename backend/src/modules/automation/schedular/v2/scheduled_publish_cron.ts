import cron from 'node-cron'
import db from '../../../../db/db.js'
import { posts_v2, users } from '../../../../db/index.js'
import { and, eq, lte, isNull } from 'drizzle-orm'
import { autoPublishQueue } from '../../queue/v2/auto-publish/auto.publish.queue.js'
import { emailQueueV2 } from '../../../notifications/queue/v2/queue.js'

export const startScheduledPublishCron = async () => {
	// run every minute
	cron.schedule('* * * * *', async () => {
		try {
			// Find all posts where schedule_at has passed and status is still "scheduled"
			const duePosts = await db
				.select()
				.from(posts_v2)
				.where(
					and(
						eq(posts_v2.status, 'scheduled'),
						lte(posts_v2.schedule_at, new Date()),
						isNull(posts_v2.deleted_at),
					),
				)

			if (!duePosts || duePosts.length === 0) {
				return
			}

			console.log(`🕐 Scheduled publish cron: found ${duePosts.length} due post(s)`)

			for (const post of duePosts) {
				try {
					// Update status to "draft" so the auto-publish worker picks it up
					await db
						.update(posts_v2)
						.set({ status: 'draft', updated_at: new Date() })
						.where(eq(posts_v2.id, post.id))

					// Queue the publish job (reuses auto-publish worker)
					await autoPublishQueue.add(
						'scheduled_publish',
						{ post_id: post.id, user_id: post.user_id },
						{ jobId: `sched_${post.id}` },
					)

					console.log(`✅ Queued scheduled publish for post ${post.id} (scheduled at ${post.schedule_at})`)
				} catch (err) {
					console.error(`Error processing scheduled post ${post.id}:`, err)

					// Mark post as failed if queuing errors
					await db
						.update(posts_v2)
						.set({ status: 'failed', updated_at: new Date() })
						.where(eq(posts_v2.id, post.id))

					// Send failure notification email
					const [user] = await db
						.select()
						.from(users)
						.where(eq(users.id, post.user_id))
						.limit(1)

					if (user) {
						emailQueueV2.add('post_failed_v2', {
							type: 'post_failed_v2',
							name: user.name,
							to: user.email,
							contentPreview: post.edited_content ?? post.generated_content,
							attemptedAt: new Date().toLocaleString(),
						})
					}
				}
			}
		} catch (error) {
			console.error('🔴 Scheduled publish cron error:', error)
		}
	})

	console.log('✅ Scheduled publish cron started')
}
