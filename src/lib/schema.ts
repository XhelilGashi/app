import { z } from 'zod';

export const contractSchema = z.object({
  country: z.enum(['DE', 'IT', 'AL', 'GB', 'RU', 'XK']).default('XK'),
  language: z.enum(['en', 'sq', 'de', 'it', 'ru']).default('sq'),
  companyData: z.object({
    name: z.string().min(1, 'Required'),
    address: z.string().min(1, 'Required'),
    cityZip: z.string().min(1, 'Required'),
    repFirstName: z.string().min(1, 'Required'),
    repLastName: z.string().min(1, 'Required'),
    repPosition: z.string().optional(),
  }),
  employeeData: z.object({
    firstName: z.string().min(1, 'Required'),
    lastName: z.string().min(1, 'Required'),
    birthdate: z.string().min(1, 'Required'),
    address: z.string().min(1, 'Required'),
  }),
  jobDetails: z.object({
    position: z.string().min(1, 'Required'),
    salary: z.coerce.number().min(1, 'Required'),
    salaryType: z.enum(['hourly', 'monthly']).default('monthly'),
    salaryFormat: z.enum(['gross', 'net']).default('gross'),
    weeklyHours: z.coerce.number().default(40),
    startDate: z.string().min(1, 'Required'),
    contractType: z.enum(['1-year', '2-year', 'permanent']).default('permanent'),
  }),
});
