// The stories of the film. who: 'woman' or 'man'. worry/good: how the person looks. pic: picture in src/mind.js.
// ask and say are shown AND spoken. After a change, make the sound files new (see README, "The film with two voices").
module.exports = {
  home: { who: 'woman', stories: [
    { id: 'h1', worry: 'frowning', good: 'raising-hand', pic: 'stairs', ask: 'Everybody can code already. Am I too late?', say: 'Not at all! Ten minutes a day, and in one month you stand up here.' },
    { id: 'h2', worry: 'shrugging', good: 'tipping-hand', pic: 'cards', ask: 'I do not even know where to start.', say: 'Do you love pictures? Start with HTML. Do you love puzzles? Take Python.' },
    { id: 'h3', worry: 'facepalming', good: 'technologist', pic: 'editor', ask: 'My code is red everywhere. I give up!', say: 'Wait! The coach finds the line and gives you a clue. And red turns green.' },
    { id: 'h4', worry: 'pouting', good: 'raising-hand', pic: 'order', ask: 'AI, cloud, data... my head is spinning.', say: 'Just choose a job. The roadmap puts everything in the right order.' },
    { id: 'h5', worry: 'shrugging', good: 'tipping-hand', pic: 'phone', ask: 'I have only my phone. Is that enough?', say: 'Yes, to begin. The code runs right on the page, even in the bus.' },
    { id: 'h6', worry: 'frowning', good: 'student', pic: 'badge', ask: 'And who believes that I can really do it?', say: 'Your badge says it. It has your name on it, and everybody can check it.' }
  ] },
  practice: { who: 'man', stories: [
    { id: 'p1', worry: 'facepalming', good: 'raising-hand', pic: 'clocks', ask: 'My head goes blank when the interview starts.', say: 'Take five mock tests here first. Then the clock is just a clock.' },
    { id: 'p2', worry: 'shrugging', good: 'tipping-hand', pic: 'stairs', ask: 'I have never written a line of code.', say: 'Then start on the first step. Nobody starts at the top.' },
    { id: 'p3', worry: 'frowning', good: 'raising-hand', pic: 'train', ask: 'Trains, pipes, percent... aptitude makes me dizzy.', say: 'See it move once, and you will not forget it.' },
    { id: 'p4', worry: 'pouting', good: 'technologist', pic: 'clues', ask: 'I have looked at this question for an hour.', say: 'Take a clue. Then one more. Then watch the film. You are never alone.' },
    { id: 'p5', worry: 'shrugging', good: 'tipping-hand', pic: 'phone', ask: 'Can I practise in the bus?', say: 'Of course. Two short questions, and you are at your stop.' },
    { id: 'p6', worry: 'shrugging', good: 'raising-hand', pic: 'lock', ask: 'My teacher gave me a code. What do I do with it?', say: 'Type it once at the top of this page, and everything opens.' },
    { id: 'p7', worry: 'teacher', good: 'teacher', pic: 'bars', ask: 'I am a trainer. Who really practises in my class?', say: 'Your dashboard shows it at once. So you can help early.' }
  ] }
};
