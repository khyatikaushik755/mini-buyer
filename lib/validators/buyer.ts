import { z } from 'zod';

export const buyerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\d{10,15}$/, "Phone must be 10-15 digits"),
  city: z.enum(['Chandigarh','Mohali','Zirakpur','Panchkula','Other']),
  propertyType: z.enum(['Apartment','Villa','Plot','Office','Retail']),
  bhk: z.enum(['BHK_1','BHK_2','BHK_3','BHK_4','Studio']).optional(),
  purpose: z.enum(['Buy','Rent']),
  budgetMin: z.number().int().optional(),
  budgetMax: z.number().int().optional(),
  timeline: z.enum(['T_0_3m','T_3_6m','T_gt_6m','Exploring']),
  source: z.enum(['Website','Referral','Walk_in','Call','Other']),
  status: z.enum(['New','Qualified','Contacted','Visited','Negotiation','Converted','Dropped']).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});
