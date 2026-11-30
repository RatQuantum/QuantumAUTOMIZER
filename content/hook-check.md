# Hook check (KB-30): run on every script before recording the voice

Give Claude the script (every line with its time), the title card text and the thumbnail idea, then this prompt.
Fix every FAIL, then record.

```
You are checking a short-form video script before it is recorded. Be strict. For each test, answer PASS or FAIL, quote the
line it is about, and say why in one sentence.

1. CLEAR HOOK: the first spoken line makes its point in plain, direct words, with no setup or greeting before it.
2. 3RD-GRADE WORDS: a 9-year-old understands every line. List any word they wouldn't (for Tamil: any word a paati or a
   schoolchild wouldn't use when speaking).
3. NAMES + NUMBERS, OR EMOTION: the hook has a specific name or number, or makes the viewer feel something (fear, surprise,
   warmth, pride).
4. BEST LINE FIRST: name the strongest line of the whole script. If it comes after 10 s and could lead, FAIL.
5. CUT THE FLUFF: list every line or phrase that can go without losing the story or the payoff.
6. PAYOFF LATE: the answer to the hook's question arrives in the last 20-30 % of the script, and the title card and the
   thumbnail do not give it away first.

Then: if any test failed, rewrite the hook (spoken line + title card) in 3 versions that pass all six, keeping the facts the
same and the length within 2 words of the original. Never add a fact, number, price or claim that is not in the script.
```

Keep the three rewrites in the reel's script file under "Hook check", with which one we chose and why.
