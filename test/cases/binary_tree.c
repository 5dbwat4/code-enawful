#include <stdio.h>
#include <stdlib.h>

void BEGIN_OF_CUSTOM_CODE() {}

typedef struct TreeNode {
    int key;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode *tnew(int key) {
    TreeNode *n = (TreeNode *)malloc(sizeof(TreeNode));
    n->key = key;
    n->left = 0;
    n->right = 0;
    return n;
}

TreeNode *tinsert(TreeNode *root, int key) {
    if (!root) return tnew(key);
    if (key < root->key) root->left = tinsert(root->left, key);
    else if (key > root->key) root->right = tinsert(root->right, key);
    return root;
}

int theight(TreeNode *root) {
    if (!root) return -1;
    int l = theight(root->left);
    int r = theight(root->right);
    if (l > r) return l + 1;
    return r + 1;
}

int tsearch(TreeNode *root, int key) {
    if (!root) return 0;
    if (key == root->key) return 1;
    if (key < root->key) return tsearch(root->left, key);
    return tsearch(root->right, key);
}

void inorder(TreeNode *root, int *out, int *idx) {
    if (!root) return;
    inorder(root->left, out, idx);
    out[(*idx)++] = root->key;
    inorder(root->right, out, idx);
}

void preorder(TreeNode *root, int *out, int *idx) {
    if (!root) return;
    out[(*idx)++] = root->key;
    preorder(root->left, out, idx);
    preorder(root->right, out, idx);
}

void tfree(TreeNode *root) {
    if (!root) return;
    tfree(root->left);
    tfree(root->right);
    free(root);
}

int main() {
    TreeNode *root = 0;
    int keys[9] = {50, 30, 70, 20, 40, 60, 80, 25, 35};
    for (int i = 0; i < 9; i++) root = tinsert(root, keys[i]);
    int a[9];
    int b[9];
    int ia = 0;
    int ib = 0;
    inorder(root, a, &ia);
    preorder(root, b, &ib);
    for (int i = 0; i < 9; i++) printf("%d ", a[i]);
    printf("| ");
    for (int i = 0; i < 9; i++) printf("%d ", b[i]);
    printf("| h=%d f25=%d f99=%d\n", theight(root), tsearch(root, 25), tsearch(root, 99));
    tfree(root);
    return 0;
}
