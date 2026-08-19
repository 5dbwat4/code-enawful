#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

static int apply(int (*op)(int, int), int a, int b) { return op(a, b); }

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }

typedef int (*binop)(int, int);

int main() {
    int (*fp)(int, int) = add;
    int r1 = fp(3, 4);
    binop fp2 = sub;
    int r2 = fp2(10, 4);
    binop table[2] = {add, sub};
    int r3 = table[1](9, 2);
    int r4 = apply(add, 5, 6);
    int r5 = apply(fp2, 20, 7);
    printf("%d %d %d %d %d\n", r1, r2, r3, r4, r5);
    return 0;
}