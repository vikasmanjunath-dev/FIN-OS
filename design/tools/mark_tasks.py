import re
done = {19,20,30,35,36,37,45,48,49,50,52,53,54,55,56,57,58,59,60,61,62,63,65,66,68,71,73,74,75,76,78,80,81,82,84,85,86,87,89}
notes = {
 10:('~','traps and dialogs checked by script; tab order not reviewed'), 11:('~','two multi-screen pages keep several h1'),
 16:('~','keyboard and autocomplete only'), 21:('~','random data not traced to the screen'), 22:('!','product voice and one FD claim are yours to decide'),
 23:('~','counted, not reduced'), 25:('~','rules present, not checked by eye'), 26:('~','shared stylesheets only'), 27:('~','rule exists, not rendered'),
 28:('~','svh done; safe-area partial'), 29:('~','page weight only'), 51:('~','two multi-screen pages'), 64:('x','login and landing covered'),
 67:('~','back button and toolbar only'), 69:('!','needs your choice which animations to keep'), 72:('~','root font size only; px text does not scale'),
 79:('~','focus rule guarded; undefined variables are not'), 83:('~','local files only, no budget comparison'),
}
s = open('design/TASKS.md').read()
def f(m):
    n = int(m.group(2))
    if n in notes:
        st, t = notes[n]; line = m.group(3).split(' — ')[0]; return f'- [{st}] T{m.group(2)} {line} — {t}'
    return f"- [{'x' if n in done else m.group(1)}] T{m.group(2)} {m.group(3)}"
s = re.sub(r'^- \[(.)\] T(\d+) (.*)$', f, s, flags=re.M)
open('design/TASKS.md','w').write(s)
import collections; print(collections.Counter(re.findall(r'^- \[(.)\] T', s, re.M)))
