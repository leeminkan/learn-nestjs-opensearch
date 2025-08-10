import {
  EventSubscriber,
  EntitySubscriberInterface,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
  DataSource,
  QueryEvent,
} from 'typeorm';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Client } from '@opensearch-project/opensearch';
import { Product } from '../product/product.entity'; // Adjust path
import { OPENSEARCH_CLIENT } from './opensearch.module';

export const PRODUCT_INDEX = 'products'; // The name of our OpenSearch index

@Injectable()
@EventSubscriber()
export class ProductSubscriber implements EntitySubscriberInterface<Product> {
  private readonly logger = new Logger(ProductSubscriber.name);

  constructor(
    private readonly dataSource: DataSource,
    @Inject(OPENSEARCH_CLIENT)
    private readonly opensearchClient: Client,
  ) {
    this.dataSource.subscribers.push(this);
  }

  listenTo() {
    return Product;
  }

  async afterQuery(event: QueryEvent<Product>) {
    if (event.query === `DELETE FROM "products"`) {
      this.logger.log('All products removed, clearing OpenSearch index');
      try {
        // Delete the entire index and recreate it
        const indexExists = await this.opensearchClient.indices.exists({
          index: PRODUCT_INDEX,
        });
        if (indexExists.body) {
          await this.opensearchClient.indices.delete({ index: PRODUCT_INDEX });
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
        }
      } catch (error) {
        this.logger.error('Error clearing products from index:', error);
      }
    }
  }

  // Called after a new product is inserted
  async afterInsert(event: InsertEvent<Product>) {
    this.logger.log(
      `Product inserted, indexing to OpenSearch: ${event.entity.id}`,
    );
    try {
      await this.opensearchClient.index({
        index: PRODUCT_INDEX,
        id: event.entity.id,
        body: event.entity,
      });
    } catch (error) {
      this.logger.error('Error indexing new product:', error);
    }
  }

  // Called after a product is updated
  async afterUpdate(event: UpdateEvent<Product>) {
    if (!event.entity) return;

    this.logger.log(
      `Product updated, re-indexing to OpenSearch: ${event.entity.id}`,
    );
    try {
      await this.opensearchClient.index({
        index: PRODUCT_INDEX,
        id: event.entity.id as string,
        body: event.entity,
      });
    } catch (error) {
      this.logger.error('Error re-indexing updated product:', error);
    }
  }

  // Called after a product is removed
  async afterRemove(event: RemoveEvent<Product>) {
    if (!event) return;

    this.logger.log(
      `Product removed, deleting from OpenSearch: ${event.entityId}`,
    );
    try {
      await this.opensearchClient.delete({
        index: PRODUCT_INDEX,
        id: event.entityId as string,
      });
    } catch (error) {
      // It's okay if it's already gone, so we check for 404
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (error.meta?.statusCode !== 404) {
        this.logger.error('Error deleting product from index:', error);
      }
    }
  }
}
