import { codeFrom, suggestEmail } from '@/lib/email-typo';

it.each([
  ['person@gmail.con', 'person@gmail.com'], // the one that bounced
  ['person@gmial.com', 'person@gmail.com'],
  ['person@gmai.con', 'person@gmail.com'],
  ['person@gmail.co', 'person@gmail.com'],
  ['person@gmailcom', 'person@gmail.com'],
  ['person@gmail', 'person@gmail.com'],
  ['person@gmail,com', 'person@gmail.com'],
  [' Person@Yaho.com ', 'Person@yahoo.com'],
  ['person@hotmial.com', 'person@hotmail.com'],
  ['person@school.con', 'person@school.com'],
  ['person@comcast.ner', 'person@comcast.net'],
])('suggests a fix for %s', (typed, meant) => expect(suggestEmail(typed)).toBe(meant));

it.each([
  'person@gmail.com', 'person@GMAIL.com', 'person@mail.com', 'person@ymail.com', 'person@yahoo.co.in', 'person@yahoo.ca',
  'person@remitbridgelabs.org', 'person@uw.edu', 'person@company.co', 'person@me.com', 'person', 'person@', '',
])('leaves %s alone', (typed) => expect(suggestEmail(typed)).toBeNull());

it.each([
  ['123456', '123456'], [' 123 456\n', '123456'], ['048213 is your RemitBridge code', '048213'],
])('finds the code in %s', (text, code) => expect(codeFrom(text)).toBe(code));

it.each(['', '12345', '1234567', 'hello'])('finds no code in %s', (text) => expect(codeFrom(text)).toBeNull());
