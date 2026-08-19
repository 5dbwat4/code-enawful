#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int prec(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}

void infix_to_postfix(const char *infix, char *post) {
    char st[64];
    int sp = 0;
    int j = 0;
    for (int i = 0; infix[i]; i++) {
        char c = infix[i];
        if (c >= '0' && c <= '9') {
            post[j++] = c;
        } else if (c == '(') {
            st[sp++] = c;
        } else if (c == ')') {
            while (sp > 0 && st[sp - 1] != '(') post[j++] = st[--sp];
            if (sp > 0) sp--;
        } else if (c == '+' || c == '-' || c == '*' || c == '/') {
            while (sp > 0 && prec(st[sp - 1]) >= prec(c)) post[j++] = st[--sp];
            st[sp++] = c;
        }
    }
    while (sp > 0) post[j++] = st[--sp];
    post[j] = '\0';
}

int eval_postfix(const char *post) {
    int st[64];
    int sp = 0;
    for (int i = 0; post[i]; i++) {
        char c = post[i];
        if (c >= '0' && c <= '9') {
            st[sp++] = c - '0';
        } else {
            int b = st[--sp];
            int a = st[--sp];
            if (c == '+') st[sp++] = a + b;
            else if (c == '-') st[sp++] = a - b;
            else if (c == '*') st[sp++] = a * b;
            else if (c == '/') st[sp++] = a / b;
        }
    }
    return st[0];
}

int main() {
    const char *exprs[4] = {"1+2*3", "(1+2)*3", "2*3-4/2", "((3+2)*(4-1))/5"};
    for (int i = 0; i < 4; i++) {
        char post[64];
        infix_to_postfix(exprs[i], post);
        int v = eval_postfix(post);
        printf("%s -> %s = %d\n", exprs[i], post, v);
    }
    return 0;
}
