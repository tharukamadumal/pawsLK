import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsDateString, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, Validate, ValidateNested, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { DayKey, OpeningHours, SOCIAL_KEYS, SocialLinks } from '../entities';

export const MAX_PHOTOS = 6;
const UPLOAD_PATH = /^\/uploads\/[\w.-]+$/;
const PHONE = /^[+\d][\d\s()-]{5,24}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** Each day is null (closed) or { open, close } as HH:MM with open before close. */
@ValidatorConstraint({ name: 'openingHours' })
export class OpeningHoursConstraint implements ValidatorConstraintInterface {
  validate(v: unknown) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    return Object.entries(v as Record<string, unknown>).every(([day, h]) => {
      if (!DAYS.includes(day as DayKey)) return false;
      if (h === null) return true;
      const { open, close } = (h ?? {}) as { open?: string; close?: string };
      return typeof open === 'string' && typeof close === 'string' && TIME.test(open) && TIME.test(close) && open < close;
    });
  }
  defaultMessage() { return 'openingHours must map mon..sun to null or { open, close } as HH:MM with open before close'; }
}

/** Known keys only; each value is an http(s) URL (blank clears it). */
@ValidatorConstraint({ name: 'socialLinks' })
export class SocialLinksConstraint implements ValidatorConstraintInterface {
  validate(v: unknown) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    return Object.entries(v as Record<string, unknown>).every(([k, url]) => (SOCIAL_KEYS as readonly string[]).includes(k)
      && typeof url === 'string' && url.length <= 200 && (url === '' || /^https?:\/\/[^\s]+$/i.test(url)));
  }
  defaultMessage() { return 'socialLinks must use facebook, instagram, tiktok or website with http(s) links'; }
}

class HolidayDto {
  @IsDateString({ strict: true }) date: string;
  @IsString() @MaxLength(80) label: string;
}

/** Fields every listing can edit: photos, contact, location, hours, holidays, appointments. */
export class ListingDetailsDto {
  @IsOptional() @IsArray() @ArrayMaxSize(MAX_PHOTOS, { message: `A listing can have at most ${MAX_PHOTOS} photos` }) @Matches(UPLOAD_PATH, { each: true, message: 'photos must be uploaded files' }) photos?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(5) @Matches(PHONE, { each: true, message: 'each phone number must be a valid number' }) phones?: string[];
  @IsOptional() @IsString() @MaxLength(300) address?: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) lat?: number | null;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) lng?: number | null;
  @IsOptional() @Validate(OpeningHoursConstraint) openingHours?: OpeningHours;
  @IsOptional() @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => HolidayDto) holidays?: HolidayDto[];
  @IsOptional() @IsBoolean() appointmentRequired?: boolean;
  @IsOptional() @Validate(SocialLinksConstraint) socialLinks?: SocialLinks;
}
