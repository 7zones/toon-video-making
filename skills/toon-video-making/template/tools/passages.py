"""The narrator reads one passage per take: consecutive lines, until a line marked "take": "new" starts the next one."""

def passages(lines):
    """runs of lines read in one take, as (index of the first line, the lines)"""
    out = []
    for i, l in enumerate(lines):
        if out and not l.get('take') == 'new': out[-1][1].append(l)
        else: out.append((i, [l]))
    return out

def pid(run):
    """a passage's name: its first and last line ids"""
    return run[0]['id'] if len(run) == 1 else f"{run[0]['id']}-{run[-1]['id']}"
