#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

static void merge(int *a, int *tmp, int lo, int mid, int hi) {
    int i = lo;
    int j = mid + 1;
    int k = lo;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else tmp[k++] = a[j++];
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}

void mergesort(int *a, int *tmp, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergesort(a, tmp, lo, mid);
    mergesort(a, tmp, mid + 1, hi);
    merge(a, tmp, lo, mid, hi);
}

int main() {
    int a[16] = {38, 27, 43, 3, 9, 82, 10, 1, 55, 21, 2, 7, 4, 33, 12, 90};
    int tmp[16];
    mergesort(a, tmp, 0, 15);
    int sum = 0;
    for (int i = 0; i < 16; i++) {
        printf("%d ", a[i]);
        sum += a[i];
    }
    printf("sum=%d\n", sum);
    return 0;
}
