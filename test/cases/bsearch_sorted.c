#include <stdio.h>

void BEGIN_OF_CUSTOM_CODE() {}

int bsearch_iter(const int *a, int lo, int hi, int key) {
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int interp(const int *a, int n, int key) {
    int lo = 0;
    int hi = n - 1;
    while (lo <= hi && key >= a[lo] && key <= a[hi]) {
        if (a[lo] == a[hi]) break;
        int pos = lo + (key - a[lo]) * (hi - lo) / (a[hi] - a[lo]);
        if (a[pos] == key) return pos;
        if (a[pos] < key) lo = pos + 1;
        else hi = pos - 1;
    }
    if (lo <= hi && a[lo] == key) return lo;
    return -1;
}

int main() {
    int arr[10] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int keys[6] = {2, 12, 56, 91, 7, 100};
    for (int i = 0; i < 6; i++) {
        int kb = bsearch_iter(arr, 0, 9, keys[i]);
        int ki = interp(arr, 10, keys[i]);
        printf("%d: %d %d\n", keys[i], kb, ki);
    }
    return 0;
}
