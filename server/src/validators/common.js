import { z } from 'zod';

export const decimalField = () => z.union([z.number(), z.string()]).transform((v) => String(v));
export const optionalDecimalField = () => decimalField().optional().nullable();
export const dateField = () => z.coerce.date();
export const optionalDateField = () => z.coerce.date().optional().nullable();
