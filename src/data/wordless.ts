export type Step = { say: string; at?: string; breathe?: boolean };
/** Guided prayers. Every Bible verse is a reference, loaded from the stored text. */
export const prayers: { id: string; title: string; line: string; minutes: number; steps: Step[] }[] = [
  { id: "none", title: "I have nothing at all", line: "No thinking required.", minutes: 3, steps: [
    { say: "You don’t have to say anything. Breathe with the moon for a minute, and let the breathing be the prayer.", breathe: true },
    { say: "Paul says that there’s help for people who don’t know what to pray. Read it once, slowly.", at: "Romans 8:26" },
    { say: "If you can manage one word, try “help”, or “here”. If you can’t, open your hands and leave them open.", breathe: true },
    { say: "That was a prayer. You can stop now." } ] },
  { id: "much", title: "There’s too much", line: "For a head like a railway station.", minutes: 5, steps: [
    { say: "Put both feet on the floor. Name five things that you can see. You’re here, and it’s now, and that’s all anyone ever has to deal with at once.", breathe: true },
    { say: "Take the loudest thing first. Say to God, “There’s this.” Don’t explain it. Then the next one: “And there’s this.” Keep going until you run out." },
    { say: "Now read this. It was said to somebody who was “anxious and troubled about many things”, and it wasn’t a telling-off.", at: "Luke 10:41-42" },
    { say: "Out of all those, is there one that’s yours to do today? Keep that one. Hand the others over for tonight. You can say, “You have these. I’ll have that.”" },
    { say: "If they come back in ten minutes, hand them over again. That isn’t failing. It’s what handing over is like." } ] },
  { id: "angry", title: "I’m angry with God", line: "He has heard worse, and kept it.", minutes: 6, steps: [
    { say: "You’re allowed. These lines are in the Bible because people sang them.", at: "Psalms 13:1-2" },
    { say: "Now say yours, starting with “How long”, or “Why”, or “You said”. Say it aloud if there’s nobody about. Don’t tidy it." },
    { say: "The psalm goes on to ask for something. What do you want him to do? Ask for that, and not for what you think you ought to want.", at: "Psalms 13:3-4" },
    { say: "It ends with trust. You may not be there. If you can’t say this today, let it stand there and say it for you.", at: "Psalms 13:5-6" },
    { say: "If nothing feels any better, that’s all right. You told him to his face. It’s a kind of faithfulness." } ] },
  { id: "sad", title: "I’m grieving", line: "Nothing will be fixed. You won’t be hurried.", minutes: 6, steps: [
    { say: "Say the name of who, or what, you’ve lost. Say it as you’d normally have said it.", breathe: true },
    { say: "This is the whole of a verse. He knew what he was about to do, and he still did this first.", at: "John 11:35" },
    { say: "Tell God one small thing about them that nobody else would think of. It may be how they answered the phone." },
    { say: "There’s a line in a psalm about what God does with tears. Read it as a picture, and not as an explanation.", at: "Psalms 56:8" },
    { say: "If you’re able, tell a person that same small thing today. And eat something." } ] },
  { id: "day", title: "The end of a day", line: "An old habit, called the examen. Ignatius of Loyola taught it in the sixteenth century.", minutes: 8, steps: [
    { say: "Get comfortable. Ask God to help you to see the day as he saw it.", breathe: true },
    { say: "Go through it from when you woke up, like walking back through a house and turning the lights off. Where was there something good? It might be very small. Say thank you for it." },
    { say: "Where did you feel most alive, or most yourself? Where did it drain out of you? Don’t judge it. Just notice it with him." },
    { say: "Is there anything that you’re sorry for? Say it plainly, once. This was written by someone who had a good deal to be sorry for.", at: "Psalms 51:10" },
    { say: "What’s coming tomorrow? Say it, and ask for what you’ll need: patience by ten o’clock, perhaps, or nerve." },
    { say: "Then stop, and go to sleep.", at: "Psalms 4:8" } ] },
  { id: "other", title: "For somebody else", line: "When you’re worried about them and it keeps going round.", minutes: 4, steps: [
    { say: "Picture them where they probably are at this minute. In the car, or at a desk, or asleep." },
    { say: "Four friends once carried a man to Jesus and let him down through the roof. They didn’t say anything that anyone wrote down.", at: "Mark 2:3-5" },
    { say: "Pick up your corner. Say their name, and put them down in front of him in your mind. You don’t have to tell him what to do.", breathe: true },
    { say: "Is there something that you could do as well? A message will do. “Thinking of you, no need to reply” has got a lot of people through a night." } ] },
  { id: "lord", title: "The Lord’s Prayer, slowly", line: "The one that he gave when they asked.", minutes: 7, steps: [
    { say: "Here is the whole of it. You may know it in older words. Those are fine too.", at: "Matthew 6:9-13" },
    { say: "“Our”. Not only mine. Who else is saying it tonight? Think of one of them." },
    { say: "Your kingdom come. Where would you most like things to be put right? Look at that place for a minute, with him.", breathe: true },
    { say: "Bread, for today. What do you need today, and not next year?" },
    { say: "Forgive us, as we forgive. Is there a name? You needn’t finish with it now. Only don’t skip it." },
    { say: "Deliver us. Say what you’re afraid of, and leave it on that word." } ] },
  { id: "jesus", title: "One sentence", line: "The Jesus Prayer, which Orthodox Christians have used for many centuries.", minutes: 5, steps: [
    { say: "The words are, “Lord Jesus Christ, Son of God, have mercy on me.” Many people add “a sinner” at the end. It grew out of what blind Bartimaeus shouted, and what the tax collector said.", at: "Luke 18:13" },
    { say: "Say the first half as you breathe in, and the second as you breathe out. Go at your own speed. When your mind wanders off, bring it back without scolding it.", breathe: true },
    { say: "“Mercy” isn’t only for the guilty. It’s what you’d ask of someone who could help. You can put another name where “me” is." },
    { say: "You could say it on the stairs, or in a queue. People do." } ] },
];
