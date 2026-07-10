import {DateTime} from 'luxon'

export const calculateNextRunAt = (
    frequency: "daily" | "every_2_days" | "weekly",
    hour: number,
    minute: number,
    timezone: string
): Date => {
    
    const now = DateTime.now().setZone(timezone)

    let next = now.set({
        hour : hour,
        minute,
        second : 0,
        millisecond : 0
    })

    if(next <= now){

        switch(frequency){
            case  "daily":
                next = next.plus({days : 1});
                break;
            case "every_2_days" :
                next = next.plus({days : 2});
                break;
            case "weekly" :
                next = next.plus({weeks : 1});
                break;
            default:
                console.log("Invalid freauency of schdular")
        }
    }

    return next.toJSDate();
}