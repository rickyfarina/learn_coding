"""Runs learner code and checks it. Used by the browser worker and by tests/check_content.mjs.

Test format: a line `call(...) ==> expected` is one test. Any other lines are
ordinary Python that runs in between (setup for the tests that follow).
"""
import ast
import builtins
import io
import json
import math
import sys
import traceback

LIMIT = 20000

EXPLAIN = {
    "SyntaxError": "Python could not read the code, so nothing ran. Look at the marked line and the one just above it for a missing colon, bracket or quote.",
    "IndentationError": "The spaces at the start of a line don't match the block it belongs to. Use 4 spaces for each level.",
    "TabError": "This mixes tabs and spaces. Use 4 spaces for each level.",
    "NameError": "Python doesn't know this name. It is misspelled, or it is used before it gets a value.",
    "UnboundLocalError": "The function assigns to this name somewhere, so Python treats it as local. It has no value yet at this line.",
    "TypeError": "An operation got the wrong kind of value, such as adding text to a number, or a function got the wrong number of arguments.",
    "ValueError": "The type is right but the value can't be used, such as int('abc').",
    "IndexError": "The position is past the end. A list of length n has positions 0 to n - 1.",
    "KeyError": "That key isn't in the dictionary or table. Check the spelling, or use .get() if it may be missing.",
    "AttributeError": "This kind of value has no such method or attribute. Often the value is None because a function didn't return anything.",
    "ZeroDivisionError": "Something was divided by zero. Decide what should happen in that case and check for it first.",
    "RecursionError": "The function kept calling itself. Check that the stopping case is reached.",
    "ModuleNotFoundError": "That module isn't available here.",
    "OperationalError": "The database rejected the SQL. Check spelling, commas and the order of the clauses.",
}


class Capture(io.StringIO):
    def write(self, s):
        if self.tell() < LIMIT:
            super().write(s)
            if self.tell() >= LIMIT:
                super().write("\n... output cut off here\n")
        return len(s)


def no_input(prompt=""):
    raise RuntimeError("input() doesn't work here. Put the value in a variable, or pass it to your function.")


def raises(kind, fn, *args, **kwargs):
    """True if fn(*args) raises this kind of error."""
    try:
        fn(*args, **kwargs)
    except kind:
        return True
    except Exception as e:
        return f"raised {type(e).__name__} instead"
    return False


def same(got, want):
    if isinstance(want, bool) or want is None:
        if want is None:
            return got is None
        return type(got).__name__ in ("bool", "bool_") and bool(got) == want
    if type(got).__name__ in ("bool", "bool_"):
        return False
    if isinstance(want, (int, float)):
        try:
            if isinstance(got, (str, list, tuple, dict, set)):
                return False
            if isinstance(want, float) and math.isnan(want):
                return math.isnan(got)
            return bool(math.isclose(got, want, rel_tol=1e-6, abs_tol=1e-9))
        except TypeError:
            return False
    if isinstance(want, (list, tuple)):
        return type(got) is type(want) and len(got) == len(want) and all(map(same, got, want))
    if isinstance(want, dict):
        return isinstance(got, dict) and got.keys() == want.keys() and all(same(got[k], want[k]) for k in want)
    try:
        return bool(got == want)
    except Exception:
        return False


def show(value):
    try:
        text = repr(value)
    except Exception as e:
        text = f"<value that can't be shown: {e}>"
    return text if len(text) < 400 else text[:400] + " ..."


def describe(err):
    kind = type(err).__name__
    line = None
    if isinstance(err, SyntaxError):
        line = err.lineno
        message = err.msg
    else:
        message = str(err)
        for frame in traceback.extract_tb(err.__traceback__):
            if frame.filename == "your code":
                line = frame.lineno
    return {"type": kind, "message": message, "line": line, "explain": EXPLAIN.get(kind, "")}


def split_tests(tests):
    """Yield ("run", code) and ("test", call, expected) steps."""
    block = []
    for line in tests.splitlines():
        if "==>" in line:
            if any(b.strip() for b in block):
                yield ("run", "\n".join(block))
            block = []
            call, want = line.split("==>", 1)
            yield ("test", call.strip(), want.strip())
        else:
            block.append(line)
    if any(b.strip() for b in block):
        yield ("run", "\n".join(block))


def run(setup, code, tests=None):
    ns = {"__name__": "__main__"}
    out = Capture()
    result = {"stdout": "", "error": None, "tests": []}
    old, old_input = sys.stdout, builtins.input
    sys.stdout, builtins.input = out, no_input
    try:
        if setup:
            exec(compile(setup, "setup", "exec"), ns)
        try:
            tree = ast.parse(code, "your code")
            # Like a notebook: a bare expression on the last line is shown.
            last = tree.body.pop() if tests is None and tree.body and isinstance(tree.body[-1], ast.Expr) else None
            exec(compile(tree, "your code", "exec"), ns)
            if last is not None:
                value = eval(compile(ast.Expression(last.value), "your code", "eval"), ns)
                if value is not None:
                    print(value if type(value).__module__.startswith(("pandas", "numpy")) else repr(value))
        except (Exception, SystemExit) as e:
            result["error"] = describe(e)
        if tests is not None and result["error"] is None:
            ns.update(raises=raises, OUTPUT=out.getvalue(), CODE=code)
            for step in split_tests(tests):
                if step[0] == "run":
                    try:
                        exec(compile(step[1], "tests", "exec"), ns)
                    except Exception as e:
                        result["tests"].append({"call": "Preparing the next test", "ok": False, "want": "", "got": "", "error": describe(e)})
                        break
                    continue
                _, call, want_src = step
                row = {"call": call, "ok": False, "want": want_src, "got": "", "error": None}
                try:
                    got = eval(compile(call, "tests", "eval"), ns)
                    want = eval(want_src, ns)
                    row.update(ok=same(got, want), got=show(got), want=show(want))
                except (Exception, SystemExit) as e:
                    row["error"] = describe(e)
                result["tests"].append(row)
    finally:
        sys.stdout, builtins.input = old, old_input
    result["stdout"] = out.getvalue()
    return json.dumps(result)
