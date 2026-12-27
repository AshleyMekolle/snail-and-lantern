export type Suggestion = { id: string; title: string; author: string; where: string; reason: string; free?: string };
/** Real books. The reasons are this app's own opinion. */
export const suggestions: { title: string; books: Suggestion[] }[] = [
  { title: "To begin with", books: [
    { id: "mere", title: "Mere Christianity", author: "C. S. Lewis", where: "Anglican", reason: "Written as radio talks in wartime. Still the clearest short case for the faith, by someone who’d been on the other side." },
    { id: "rowan", title: "Being Christian", author: "Rowan Williams", where: "Anglican", reason: "Under a hundred pages on baptism, the Bible, the Eucharist and prayer. Read it in an afternoon, then again." },
    { id: "simply", title: "Simply Christian", author: "N. T. Wright", where: "Anglican", reason: "Starts from the things we can’t stop wanting: justice, beauty, one another." },
    { id: "worth", title: "How to Read the Bible for All Its Worth", author: "Gordon D. Fee and Douglas Stuart", where: "Evangelical", reason: "Teaches you to read a letter as a letter and a poem as a poem. It’ll save you from a hundred bad sermons." } ] },
  { title: "For doubt and hard questions", books: [
    { id: "reason", title: "The Reason for God", author: "Timothy Keller", where: "Presbyterian", reason: "Takes the common objections one at a time, without sneering." },
    { id: "unapologetic", title: "Unapologetic", author: "Francis Spufford", where: "Anglican", reason: "Not whether it’s true, but why it makes emotional sense. It swears a good deal, and is very moving about the cross." },
    { id: "resurrection", title: "The Resurrection of the Son of God", author: "N. T. Wright", where: "Anglican", reason: "The long historical argument that it happened. Eight hundred pages; read chapter 18 if you can’t face it all." },
    { id: "ehrman", title: "How Jesus Became God", author: "Bart D. Ehrman", where: "Agnostic scholar", reason: "The other side, put well by a historian who used to believe. If your faith can’t be in the same room as this, it’s better to know." },
    { id: "wiman", title: "My Bright Abyss", author: "Christian Wiman", where: "Protestant poet", reason: "Belief put together in pieces, by a poet with cancer. Go slowly." } ] },
  { title: "For suffering", books: [
    { id: "grief", title: "A Grief Observed", author: "C. S. Lewis", where: "Anglican", reason: "His notebooks after his wife died. He takes back nearly everything he had said about pain, and then doesn’t." },
    { id: "lament", title: "Lament for a Son", author: "Nicholas Wolterstorff", where: "Reformed", reason: "A philosopher whose son died climbing. No explanations at all." },
    { id: "bowler", title: "Everything Happens for a Reason: And Other Lies I’ve Loved", author: "Kate Bowler", where: "Mennonite background", reason: "A young historian with stage four cancer looks at the things that people say. Funny and furious." },
    { id: "karamazov", title: "The Brothers Karamazov", author: "Fyodor Dostoevsky", where: "Russian Orthodox", reason: "The best argument against God and the best answer to it, both by a believer, in one very long novel.", free: "https://www.gutenberg.org/ebooks/28054" } ] },
  { title: "Old friends", books: [
    { id: "confessions", title: "Confessions", author: "Augustine", where: "Before the churches divided", reason: "The first autobiography of its kind, and it’s all said to God. Books 1 to 9 are the story.", free: "https://www.gutenberg.org/ebooks/3296" },
    { id: "pensees", title: "Pensées", author: "Blaise Pascal", where: "Roman Catholic", reason: "Notes for a book that he didn’t live to write, by a scientist who distrusted easy proof. Dip.", free: "https://www.gutenberg.org/ebooks/18269" },
    { id: "julian", title: "Revelations of Divine Love", author: "Julian of Norwich", where: "Medieval English", reason: "The earliest book in English that we know to be by a woman. She asks God the hard question, and won’t let it go.", free: "https://www.gutenberg.org/ebooks/52958" },
    { id: "weil", title: "Waiting for God", author: "Simone Weil", where: "On the doorstep", reason: "Letters and essays. Begin with the one about school studies, which is really about prayer." } ] },
  { title: "For praying and living", books: [
    { id: "bloom", title: "Beginning to Pray", author: "Anthony Bloom", where: "Russian Orthodox", reason: "He was a doctor in the French Resistance before he was a bishop. The first chapter is about God being absent." },
    { id: "lawrence", title: "The Practice of the Presence of God", author: "Brother Lawrence", where: "Roman Catholic", reason: "A monastery cook on praying among the pans. Very short.", free: "https://www.gutenberg.org/ebooks/13871" },
    { id: "together", title: "Life Together", author: "Dietrich Bonhoeffer", where: "Lutheran", reason: "On living with actual Christians and not ideal ones. Written after the Gestapo had closed his seminary." },
    { id: "liturgy", title: "Liturgy of the Ordinary", author: "Tish Harrison Warren", where: "Anglican", reason: "One day, from making the bed to going to sleep, as a way of being with God." },
    { id: "sabbath", title: "The Sabbath", author: "Abraham Joshua Heschel", where: "Jewish", reason: "A rabbi on the holiness of time. Nobody has written better about stopping." },
    { id: "gilead", title: "Gilead", author: "Marilynne Robinson", where: "Congregationalist", reason: "An old pastor writes to his small son. A novel about grace in which hardly anything happens." } ] },
];
