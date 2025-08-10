import { Injectable, Inject, Logger } from '@nestjs/common';
import { Client } from '@opensearch-project/opensearch';
import { OPENSEARCH_CLIENT } from './opensearch.module';
import { PRODUCT_INDEX } from './product.subscriber';
import { Hit } from '@opensearch-project/opensearch/api/_types/_core.search';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    @Inject(OPENSEARCH_CLIENT)
    private readonly opensearchClient: Client,
  ) {}

  async searchProducts(query: string) {
    this.logger.log(`Searching for products with query: "${query}"`);
    try {
      const response = await this.opensearchClient.search({
        index: PRODUCT_INDEX,
        body: {
          query: {
            // A multi_match query searches across multiple fields
            multi_match: {
              query: query,
              fields: ['name^3', 'description', 'category'], // '^3' boosts the 'name' field
              fuzziness: 'AUTO', // Allows for typos
            },
          },
        },
      });

      // Extract the source documents from the response hits
      return response.body.hits.hits.map((hit: Hit) => hit._source);
    } catch (error) {
      this.logger.error('Error during product search:', error);
      throw new Error('Failed to perform search.');
    }
  }
}
