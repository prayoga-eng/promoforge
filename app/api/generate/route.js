import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const fields = [
  'businessName',
  'businessCategory',
  'productOrService',
  'targetCustomers',
  'promotionalOffer',
  'contactNumber',
  'tone',
  'language',
];

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validate(body) {
  const data = Object.fromEntries