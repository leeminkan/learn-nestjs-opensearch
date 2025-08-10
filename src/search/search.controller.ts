import { Controller, Get, Query, ValidationPipe } from '@nestjs/common';
import { SearchService } from './search.service';
import { IsString, IsNotEmpty } from 'class-validator';

// DTO for query parameter validation
class SearchQueryDto {
  @IsString()
  @IsNotEmpty()
  q: string;
}

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  async search(@Query(new ValidationPipe()) query: SearchQueryDto) {
    return this.searchService.searchProducts(query.q);
  }
}
