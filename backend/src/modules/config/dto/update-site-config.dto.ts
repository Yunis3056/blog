import { IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class UpdateSiteConfigDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  site_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  site_description?: string;

  @IsOptional()
  @IsUrl({
    require_protocol: true,
    require_tld: false,
  })
  @MaxLength(300)
  site_url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  giscus_repo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  giscus_repo_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  giscus_category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  giscus_category_id?: string;
}
