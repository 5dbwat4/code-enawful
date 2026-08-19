#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

static int swaps = 0;

static void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
    swaps++;
}

static int partition(int *a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) {
            i++;
            swap(&a[i], &a[j]);
        }
    }
    swap(&a[i + 1], &a[hi]);
    return i + 1;
}

void quicksort(int *a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quicksort(a, lo, p - 1);
    quicksort(a, p + 1, hi);
}

int main() {
    int a[12] = {9, 7, 5, 11, 12, 2, 14, 3, 10, 6, 8, 1};
    quicksort(a, 0, 11);
    for (int i = 0; i < 12; i++) printf("%d ", a[i]);
    printf("swaps=%d\n", swaps);
    return 0;
}
