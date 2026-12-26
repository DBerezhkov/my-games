"""Мебель, вылепленная для «Внучка»: берём готовые функции из его things.py, чтобы не держать вторую копию"""
import ast, os
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../vnuchek/tools/things.py')
def borrow(names, env):
    s = open(SRC).read()
    for n in ast.parse(s).body:
        if isinstance(n, ast.FunctionDef) and n.name in names: exec(compile(ast.Module([n], []), SRC, 'exec'), env)
