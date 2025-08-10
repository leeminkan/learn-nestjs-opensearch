import { Module } from '@nestjs/common';
import { Client } from '@opensearch-project/opensearch';

export const OPENSEARCH_CLIENT = 'OPENSEARCH_CLIENT';

@Module({
  providers: [
    {
      provide: OPENSEARCH_CLIENT,
      useFactory: () => {
        // In a real app, use ConfigService to get the node URL
        const client = new Client({
          node: process.env.OPENSEARCH_NODE || 'http://localhost:9200',
        });
        return client;
      },
    },
  ],
  exports: [OPENSEARCH_CLIENT],
})
export class OpenSearchModule {}
