#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int lis(const int a[], int n) {
    int dp[20];
    int best = 0;
    for (int i = 0; i < n; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
        }
        if (dp[i] > best) best = dp[i];
    }
    return best;
}

int main() {
    int a[10] = {10, 22, 9, 33, 21, 50, 41, 60, 80, 3};
    printf("%d\n", lis(a, 10));
    int b[6] = {5, 4, 3, 2, 1, 0};
    printf("%d\n", lis(b, 6));
    int c[8] = {1, 2, 3, 4, 5, 6, 7, 8};
    printf("%d\n", lis(c, 8));
    return 0;
}
