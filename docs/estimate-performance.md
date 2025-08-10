### Indexing Performance vs. Search Performance

First, we need to separate "requests" into two distinct categories:

1.  **Indexing (Writes):** How many documents can you add to the cluster per second? This is typically done in batches using the `_bulk` API.
2.  **Searching (Reads):** How many queries can the cluster answer per second? This is the most variable metric.

---

### Performance Estimates (Ballpark Figures)

Here are some common performance ranges you might expect from the small and medium setups.

| System Type                                                                    | Indexing Performance (Writes)                                                        | Search Performance (Reads)                                                                       |
| :----------------------------------------------------------------------------- | :----------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| **Small System**\<br/\>(3 nodes, 2-4 vCPU, 8-16GB RAM each)                    | **500 - 2,000 documents/sec**\<br/\>(Using bulk requests of small, simple documents) | **20 - 200 queries/sec**\<br/\>(20 for complex aggregations, 200+ for simple term/match queries) |
| **Medium System**\<br/\>(3 master + 3 data nodes, 8-16 vCPU, 32-64GB RAM each) | **10,000 - 50,000+ documents/sec**\<br/\>(Well-tuned bulk requests)                  | **100 - 1,500+ queries/sec**\<br/\>(100 for heavy aggregations, 1500+ for simple lookups)        |

---

### Key Factors That Dramatically Influence These Numbers

The ranges above are wide for a reason. Here are the factors that will push your performance to the high or low end of those ranges:

#### 💡 For Search Performance (Reads)

1.  **Query Complexity (The Biggest Factor):**
    - **High RPS:** A simple "match" query on an indexed field is extremely fast.
    - **Low RPS:** A complex query with multiple aggregations (like calculating averages, sums, and bucketing results) across millions of documents is very CPU and memory-intensive and will result in much lower RPS.

2.  **Document Size & Complexity:**
    - **High RPS:** Searching small, flat JSON documents is fast.
    - **Low RPS:** Searching large documents with many nested fields and arrays is slower.

3.  **Shard Strategy:**
    - **High RPS:** A query that can be answered by hitting just one or two shards is much faster than a query that has to be broadcast to dozens of shards across the cluster.
    - **Low RPS:** Having too many small shards creates unnecessary overhead, as the coordinating node has to gather and merge results from all of them.

#### 🚀 For Indexing Performance (Writes)

1.  **Bulk Request Size:**
    - Indexing documents one by one is extremely slow. The key to high write throughput is using the `_bulk` API. The optimal bulk request size is typically between **5-15 MB**. Sending batches that are too small or too large can decrease performance.

2.  **Document Complexity:**
    - Simple documents with few fields are faster to index.
    - Documents with many fields, complex nesting, or fields that require heavy analysis (like full-text analysis in multiple languages) take more CPU time to index.

3.  **Number of Replicas:**
    - Every replica shard creates an additional copy of your data. `number_of_replicas: 1` means every document you index must be written twice (once to the primary shard, once to the replica). This provides high availability but slightly reduces the maximum indexing speed compared to having zero replicas.

In conclusion, use these numbers as a starting point for your capacity planning. The only way to know for sure is to **benchmark your cluster with your own data and your most common query patterns.** Tools like OpenSearch Benchmark are designed for exactly this purpose.
