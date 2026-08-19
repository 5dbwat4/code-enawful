#include <stdio.h>
#include <stdlib.h>

void BEGIN_OF_CUSTOM_CODE() {}

int josephus_array(int n, int k) {
    int *people = (int *)malloc((size_t)n * sizeof(int));
    for (int i = 0; i < n; i++) people[i] = 1;
    int alive = n;
    int idx = 0;
    int result = -1;
    while (alive > 1) {
        int steps = (k - 1) % alive;
        while (1) {
            if (people[idx]) {
                if (steps == 0) break;
                steps--;
            }
            idx = (idx + 1) % n;
        }
        people[idx] = 0;
        alive--;
        idx = (idx + 1) % n;
    }
    for (int i = 0; i < n; i++) {
        if (people[i]) result = i;
    }
    free(people);
    return result;
}

int josephus_rec(int n, int k) {
    if (n == 1) return 0;
    return (josephus_rec(n - 1, k) + k) % n;
}

int main() {
    int a1 = josephus_array(7, 3);
    int r1 = josephus_rec(7, 3);
    printf("%d %d\n", a1, r1);
    int a2 = josephus_array(41, 3);
    int r2 = josephus_rec(41, 3);
    printf("%d %d\n", a2, r2);
    int a3 = josephus_array(10, 5);
    int r3 = josephus_rec(10, 5);
    printf("%d %d\n", a3, r3);
    return 0;
}
