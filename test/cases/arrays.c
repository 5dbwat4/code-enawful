#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int main() {
    int a[5] = {1, 2, 3, 4, 5};
    int mat[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int zeros[10] = {0};
    int p1 = a[2];
    int p2 = mat[1][2];
    int *ptr = a;
    int p3 = *(ptr + 1);
    char *s = "hello";
    int ch = s[1];
    unsigned long sz = sizeof(a);
    unsigned long sz2 = sizeof(int);
    unsigned long cnt = sizeof(mat) / sizeof(mat[0]);
    int p4 = *(a + 3);
    int p5 = *(a + 4);
    printf("%d %d %d %d %d %d\n", p1, p2, p3, p4, p5, ch);
    printf("%lu %lu %lu\n", sz2, sz, cnt);
    return 0;
}