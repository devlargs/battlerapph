import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { SiteSettingsType } from './site-settings.model';

@InputType()
export class UpdateSiteSettingInput {
  @IsNotEmpty({ message: 'Content is required' })
  @IsString({ message: 'Content must be a string' })
  @Field(() => String)
  content: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}

@InputType()
export class SiteSettingFilterInput {
  @IsOptional()
  @IsEnum(SiteSettingsType, { message: 'Invalid site settings type' })
  @Field(() => String, { nullable: true })
  type?: SiteSettingsType;

  @IsOptional()
  @Field(() => String, { nullable: true })
  sortBy?: 'type' | 'createdAt' | 'updatedAt';

  @IsOptional()
  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
