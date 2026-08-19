#include <stdio.h>
#include <stdlib.h>

void BEGIN_OF_CUSTOM_CODE() {}

int cmp_asc(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return x - y;
}

int cmp_desc(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return y - x;
}

int cmp_abs(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    if (x < 0) x = -x;
    if (y < 0) y = -y;
    return x - y;
}

typedef int (*binop)(int, int);

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }
int div_op(int a, int b) { return b == 0 ? 0 : a / b; }

int main() {
    int arr[8] = {3, -7, 2, 9, -4, 6, 1, 5};
    int copy[8];
    for (int i = 0; i < 8; i++) copy[i] = arr[i];
    qsort(copy, 8, sizeof(int), cmp_asc);
    for (int i = 0; i < 8; i++) printf("%d ", copy[i]);
    printf("|\n");
    for (int i = 0; i < 8; i++) copy[i] = arr[i];
    qsort(copy, 8, sizeof(int), cmp_desc);
    for (int i = 0; i < 8; i++) printf("%d ", copy[i]);
    printf("|\n");
    for (int i = 0; i < 8; i++) copy[i] = arr[i];
    qsort(copy, 8, sizeof(int), cmp_abs);
    for (int i = 0; i < 8; i++) printf("%d ", copy[i]);
    printf("\n");

    binop table[4] = {add, sub, mul, div_op};
    const char *ops = "+-*/";
    int acc = 24;
    for (int i = 0; i < 4; i++) {
        int x = 6;
        int y = 2;
        int r = table[i](x, y);
        acc = table[i](acc, 2);
        printf("%c: %d %d\n", ops[i], r, acc);
    }
    return 0;
}
