import ast
import operator as op
import os

from flask import Flask, jsonify, request

app = Flask(__name__)

BIN_OPS = {
    ast.Add: op.add,
    ast.Sub: op.sub,
    ast.Mult: op.mul,
    ast.Div: op.truediv,
    ast.Mod: op.mod,
    ast.Pow: op.pow,
}
UNARY_OPS = {ast.UAdd: op.pos, ast.USub: op.neg}
MAX_LEN = 200


def evaluate(node):
    """Evaluate a parsed expression using only numbers and + - * / % **."""
    if isinstance(node, ast.Expression):
        return evaluate(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in BIN_OPS:
        left, right = evaluate(node.left), evaluate(node.right)
        if isinstance(node.op, ast.Pow) and abs(right) > 100:
            raise ValueError("Exponent too large")
        return BIN_OPS[type(node.op)](left, right)
    if isinstance(node, ast.UnaryOp) and type(node.op) in UNARY_OPS:
        return UNARY_OPS[type(node.op)](evaluate(node.operand))
    raise ValueError("Unsupported expression")


def format_number(value):
    if isinstance(value, float):
        if value != value or value in (float("inf"), float("-inf")):
            raise ValueError("Result is out of range")
        value = round(value, 10)
        if value.is_integer():
            return str(int(value))
    return str(value)


@app.get("/health")
def health():
    return jsonify(status="ok")


@app.post("/calculate")
def calculate():
    data = request.get_json(silent=True) or {}
    expression = str(data.get("expression", "")).strip()

    if not expression:
        return jsonify(error="Enter an expression to calculate."), 400
    if len(expression) > MAX_LEN:
        return jsonify(error="Expression is too long."), 400

    try:
        tree = ast.parse(expression, mode="eval")
        result = evaluate(tree)
        return jsonify(expression=expression, result=format_number(result))
    except ZeroDivisionError:
        return jsonify(error="Cannot divide by zero."), 400
    except (SyntaxError, ValueError, OverflowError):
        return jsonify(error="That expression isn't valid."), 400


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
