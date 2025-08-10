import { Module, Inject, OnModuleInit, Logger } from '@nestjs/common';
import { OpenSearchModule, OPENSEARCH_CLIENT } from './opensearch.module';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { ProductSubscriber, PRODUCT_INDEX } from './product.subscriber';
import { Client } from '@opensearch-project/opensearch';

@Module({
  imports: [OpenSearchModule],
  providers: [SearchService, ProductSubscriber],
  controllers: [SearchController],
  exports: [SearchService],
})
export class SearchModule implements OnModuleInit {
  private readonly logger = new Logger(SearchModule.name);

  constructor(
    @Inject(OPENSEARCH_CLIENT) private readonly opensearchClient: Client,
  ) {}

  // This lifecycle hook runs once the module has been initialized.
  async onModuleInit() {
    this.logger.log('Initializing SearchModule...');
    await this.createIndexWithMapping();
  }

  // This new method creates the index with the correct mapping if it doesn't exist.
  private async createIndexWithMapping() {
    const indexExists = await this.opensearchClient.indices.exists({
      index: PRODUCT_INDEX,
    });

    if (indexExists.body) {
      this.logger.log(
        `Index "${PRODUCT_INDEX}" already exists. Skipping creation.`,
      );
      return;
    }

    this.logger.log(
      `Index "${PRODUCT_INDEX}" not found. Creating index with mapping...`,
    );

    try {
      await this.opensearchClient.indices.create({
        index: PRODUCT_INDEX,
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              name: { type: 'text' },
              description: { type: 'text' },
              price: { type: 'double' }, // Use 'double' to accept both integers and decimals
              category: { type: 'keyword' },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
        },
      });
      this.logger.log(`Index "${PRODUCT_INDEX}" created successfully.`);
    } catch (error) {
      this.logger.error(`Failed to create index "${PRODUCT_INDEX}"`, error);
    }
  }
}
