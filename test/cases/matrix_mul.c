#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

void matmul(int a[3][3], int b[3][3], int c[3][3]) {
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            int s = 0;
            for (int k = 0; k < 3; k++) s += a[i][k] * b[k][j];
            c[i][j] = s;
        }
    }
}

void transpose(int a[3][3], int out[3][3]) {
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) out[j][i] = a[i][j];
    }
}

int main() {
    int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int b[3][3] = {{9, 8, 7}, {6, 5, 4}, {3, 2, 1}};
    int c[3][3];
    matmul(a, b, c);
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) printf("%d ", c[i][j]);
        printf("\n");
    }
    int t[3][3];
    transpose(a, t);
    int tr = 1;
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            if (t[i][j] != a[j][i]) tr = 0;
        }
    }
    int trace = c[0][0] + c[1][1] + c[2][2];
    printf("transpose_ok=%d trace=%d\n", tr, trace);
    return 0;
}
