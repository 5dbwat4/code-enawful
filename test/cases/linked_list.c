#include <stdio.h>
#include <stdlib.h>

void BEGIN_OF_CUSTOM_CODE() {}

typedef struct Node {
    int val;
    struct Node *next;
    unsigned marked : 1;
} Node;

Node *node_new(int v) {
    Node *n = (Node *)malloc(sizeof(Node));
    n->val = v;
    n->next = 0;
    n->marked = 1;
    return n;
}

Node *insert(Node *head, int v) {
    Node *n = node_new(v);
    n->next = head;
    return n;
}

Node *delete_val(Node *head, int v) {
    Node *cur = head;
    Node *prev = 0;
    while (cur) {
        if (cur->val == v) {
            if (prev) prev->next = cur->next;
            else head = cur->next;
            free(cur);
            return head;
        }
        prev = cur;
        cur = cur->next;
    }
    return head;
}

Node *reverse(Node *head) {
    Node *prev = 0;
    Node *cur = head;
    while (cur) {
        Node *nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}

void print_list(Node *head) {
    int count = 0;
    Node *cur = head;
    while (cur) {
        printf("%d%s", cur->val, cur->marked ? "" : "?");
        count++;
        if (cur->next) printf("->");
        cur = cur->next;
    }
    printf(" [%d]\n", count);
}

void free_list(Node *head) {
    while (head) {
        Node *nxt = head->next;
        free(head);
        head = nxt;
    }
}

int main() {
    Node *head = 0;
    int vals[6] = {1, 2, 3, 4, 5, 6};
    for (int i = 0; i < 6; i++) head = insert(head, vals[i]);
    print_list(head);
    head = delete_val(head, 3);
    print_list(head);
    head = delete_val(head, 9);
    print_list(head);
    head = reverse(head);
    print_list(head);
    free_list(head);
    return 0;
}
