import { assertEquals } from "https://deno.land/std/testing/asserts.ts";
import { validate } from "../dist/index.js";
import { schema } from "../dist/UNREGISTERED_REFUNDS.js";

const validForm3Refund: any = {
  report_type: "F3",
  form_type: "SB20A",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION",
  transaction_id: "B56123456789-1234",
  entity_type: "ORG",
  payee_organization_name: "Acme Unregistered Org",
  payee_street_1: "123 Main Street",
  payee_street_2: null,
  payee_city: "Washington",
  payee_state: "DC",
  payee_zip: "20001",
  election_code: "P2026",
  election_other_description: null,
  expenditure_date: "2026-02-15",
  expenditure_amount: 150,
  aggregation_group: "GENERAL",
  expenditure_purpose_descrip: null,
  category_code: "001",
  memo_code: null,
  memo_text_description: null,
};

const validForm3XRefund: any = {
  ...validForm3Refund,
  report_type: "F3X",
  form_type: "SB28A",
  election_code: null,
};

Deno.test({
  name: "UNREGISTERED_REFUNDS should pass with valid Form 3 data on SB20A",
  fn: async () => {
    const result = await validate(schema, validForm3Refund);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should allow negative amount and optional purpose for non-void",
  fn: async () => {
    const data = {
      ...validForm3Refund,
      expenditure_amount: -50,
      expenditure_purpose_descrip: "Refund adjustment",
    };
    const result = await validate(schema, data);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should fail Form 3 if form_type is SB28A instead of SB20A",
  fn: async () => {
    const data = { ...validForm3Refund, form_type: "SB28A" };
    const result = await validate(schema, data);
    assertEquals(result.length > 0, true);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should pass Form 3X on SB28A without election_code",
  fn: async () => {
    const result = await validate(schema, validForm3XRefund);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should fail Form 3X if form_type is SB20A instead of SB28A",
  fn: async () => {
    const data = { ...validForm3XRefund, form_type: "SB20A" };
    const result = await validate(schema, data);
    assertEquals(result.length > 0, true);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should require election_code on Form 3",
  fn: async () => {
    const missingCode = { ...validForm3Refund, election_code: null };
    const result = await validate(schema, missingCode);
    assertEquals(result.length > 0, true);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should require election_other_description when election_code is Other",
  fn: async () => {
    const missingDesc = {
      ...validForm3Refund,
      election_code: "O2026",
      election_other_description: null,
    };
    const failResult = await validate(schema, missingDesc);
    assertEquals(failResult.length > 0, true);

    const withDesc = {
      ...missingDesc,
      election_other_description: "Special Runoff",
    };
    const passResult = await validate(schema, withDesc);
    assertEquals(passResult, []);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should require entity_type ORG",
  fn: async () => {
    const data = { ...validForm3Refund, entity_type: "COM" };
    const result = await validate(schema, data);
    assertEquals(result.length > 0, true);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS Void should pass with negative amount and purpose Void on Form 3 and Form 3X",
  fn: async () => {
    const f3Void = {
      ...validForm3Refund,
      transaction_type_identifier:
        "REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID",
      expenditure_amount: -150,
      expenditure_purpose_descrip: "Void",
    };
    assertEquals(await validate(schema, f3Void), []);

    const f3xVoid = {
      ...validForm3XRefund,
      transaction_type_identifier:
        "REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID",
      expenditure_amount: -150,
      expenditure_purpose_descrip: "Void",
    };
    assertEquals(await validate(schema, f3xVoid), []);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS Void should fail if amount is non-negative",
  fn: async () => {
    const positiveVoid = {
      ...validForm3Refund,
      transaction_type_identifier:
        "REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID",
      expenditure_amount: 150,
      expenditure_purpose_descrip: "Void",
    };
    assertEquals((await validate(schema, positiveVoid)).length > 0, true);

    const zeroVoid = { ...positiveVoid, expenditure_amount: 0 };
    assertEquals((await validate(schema, zeroVoid)).length > 0, true);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS Void should require expenditure_purpose_descrip to be Void",
  fn: async () => {
    const nullPurpose = {
      ...validForm3Refund,
      transaction_type_identifier:
        "REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID",
      expenditure_amount: -150,
      expenditure_purpose_descrip: null,
    };
    assertEquals((await validate(schema, nullPurpose)).length > 0, true);

    const wrongPurpose = {
      ...nullPurpose,
      expenditure_purpose_descrip: "Not Void",
    };
    assertEquals((await validate(schema, wrongPurpose)).length > 0, true);
  },
});

Deno.test({
  name: "UNREGISTERED_REFUNDS should only allow category codes 001 through 012",
  fn: async () => {
    const valid = { ...validForm3Refund, category_code: "012" };
    assertEquals(await validate(schema, valid), []);

    const invalid = { ...validForm3Refund, category_code: "013" };
    assertEquals((await validate(schema, invalid)).length > 0, true);
  },
});
