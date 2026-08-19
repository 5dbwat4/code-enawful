#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

#define MAXN 20

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int adj[MAXN][MAXN];
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (scanf("%d", &adj[i][j]) != 1) return 1;
        }
    }
    int start;
    if (scanf("%d", &start) != 1) return 1;
    int dist[MAXN];
    int q[MAXN];
    int qh = 0;
    int qt = 0;
    for (int i = 0; i < n; i++) dist[i] = -1;
    dist[start] = 0;
    q[qt++] = start;
    while (qh < qt) {
        int u = q[qh++];
        for (int v = 0; v < n; v++) {
            if (adj[u][v] && dist[v] < 0) {
                dist[v] = dist[u] + 1;
                q[qt++] = v;
            }
        }
    }
    for (int i = 0; i < n; i++) printf("%d ", dist[i]);
    printf("\n");
    return 0;
}
