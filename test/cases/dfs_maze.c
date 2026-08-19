#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

#define MAX 32

char grid[MAX][MAX];
int seen[MAX][MAX];
int R;
int C;

int flood(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C) return 0;
    if (grid[r][c] != '#' || seen[r][c]) return 0;
    seen[r][c] = 1;
    int cnt = 1;
    cnt += flood(r + 1, c);
    cnt += flood(r - 1, c);
    cnt += flood(r, c + 1);
    cnt += flood(r, c - 1);
    return cnt;
}

int main() {
    int startr;
    int startc;
    if (scanf("%d %d", &R, &C) != 2) return 1;
    if (scanf("%d %d", &startr, &startc) != 2) return 1;
    for (int i = 0; i < R; i++) {
        char line[48];
        if (scanf("%47s", line) != 1) return 1;
        for (int j = 0; j < C; j++) grid[i][j] = line[j];
    }
    int region = flood(startr, startc);
    int total = 0;
    for (int i = 0; i < R; i++) {
        for (int j = 0; j < C; j++) {
            if (grid[i][j] == '#') total++;
        }
    }
    printf("region=%d total=%d\n", region, total);
    return 0;
}
