import cron from 'node-cron'
import db from '../../../../db/db.js'
import {
	posts_v2,
	draft_tokens,
	user_preferences,
} from '../../../../db/index.js'
import { and, eq, lte } from 'drizzle-orm'
import { autoPublishQueue } from '../../queue/v2/auto-publish/auto.publish.queue.js'

export const startAutoPublishCron = async () => {
	// run every minute
	cron.schedule('* * * * *', async () => {
		console.log('🕒 Auto-publish cron checking expired draft tokens...')

		try {
			const dueTokens = await db
				.select()
				.from(draft_tokens)
				.where(and(eq(draft_tokens.used, false), lte(draft_tokens.expires_at, new Date())))

			if (!dueTokens || dueTokens.length === 0) {
				// nothing to do
				return
			}

			console.log(`Found ${dueTokens.length} expired draft token(s)`)

			for (const token of dueTokens) {
				try {
					const [post] = await db
						.select()
						.from(posts_v2)
						.where(eq(posts_v2.id, token.post_id))

					if (!post) {
						// mark token used to avoid re-processing
						await db
							.update(draft_tokens)
							.set({ used: true, used_at: new Date(), updated_at: new Date() })
							.where(eq(draft_tokens.id, token.id))
						continue
					}

					const [pref] = await db
						.select()
						.from(user_preferences)
						.where(eq(user_preferences.user_id, post.user_id))

					const autoPublish = pref?.auto_publish_enabled ?? false

					if (autoPublish) {
						// queue publish job
						await autoPublishQueue.add(
							'auto_publish',
							{ post_id: post.id, user_id: post.user_id },
							{ jobId: `auto_${post.id}` },
						)

						// mark token used
						await db
							.update(draft_tokens)
							.set({ used: true, used_at: new Date(), updated_at: new Date() })
							.where(eq(draft_tokens.id, token.id))

						console.log(`✅ Queued auto-publish for post ${post.id}`)
					} else {
						// archive the post instead of publishing
						await db
							.update(posts_v2)
							.set({ status: 'archived', updated_at: new Date() })
							.where(eq(posts_v2.id, post.id))

						await db
							.update(draft_tokens)
							.set({ used: true, used_at: new Date(), updated_at: new Date() })
							.where(eq(draft_tokens.id, token.id))

						console.log(`🗄 Archived post ${post.id} (auto-publish disabled)`)
					}
				} catch (err) {
					console.error('Error processing expired draft token', err)
				}
			}
		} catch (error) {
			console.error('🔴 Auto-publish cron error:', error)
		}
	})

	console.log('✅ Auto-publish cron started')
}