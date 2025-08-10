import { Module } from '@nestjs/common';
import { OpenSearchModule } from './opensearch.module'; // We will create this next
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { ProductSubscriber } from './product.subscriber';

@Module({
  imports: [
    // This module will provide the OpenSearch client
    OpenSearchModule,
  ],
  providers: [SearchService, ProductSubscriber],
  controllers: [SearchController],
  exports: [SearchService, ProductSubscriber],
})
export class SearchModule {}
