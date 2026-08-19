#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int knap(int W, const int wt[], const int val[], int n) {
    int dp[10][21];
    for (int i = 0; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            if (i == 0 || w == 0) {
                dp[i][w] = 0;
            } else if (wt[i - 1] <= w) {
                int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];
                int skip = dp[i - 1][w];
                dp[i][w] = take > skip ? take : skip;
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][W];
}

int main() {
    int wt[5] = {2, 3, 4, 5, 9};
    int val[5] = {3, 4, 5, 8, 10};
    printf("%d\n", knap(20, wt, val, 5));
    int wt2[4] = {1, 3, 4, 5};
    int val2[4] = {1, 4, 5, 7};
    printf("%d\n", knap(7, wt2, val2, 4));
    return 0;
}
