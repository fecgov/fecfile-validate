import { assertEquals } from "https://deno.land/std/testing/asserts.ts";
import { validate } from "../dist/index.js";
import { schema } from "../dist/TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES.js";

const perfectForm = {
  report_type: "F3",
  form_type: "SB18",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES",
  transaction_id: "B123456789-1234",
  entity_type: "COM",
  payee_organization_name: "Committee",
  payee_street_1: "123 Main Street",
  payee_city: "Washington",
  payee_state: "DC",
  payee_zip: "20000",
  expenditure_date: "2026-01-15",
  expenditure_amount: 100,
  beneficiary_committee_fec_id: "C00654321",
  beneficiary_committee_name: "Recipient Committee",
  election_code: "P2026",
  election_other_description: null,
  category_code: "001",
};

Deno.test({
  name: "it should pass with valid Form 3 data",
  fn: async () => {
    const result = await validate(schema, perfectForm);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "it should require election information on Form 3",
  fn: async () => {
    const thisData = { ...perfectForm };
    delete (thisData as Partial<typeof perfectForm>).election_code;
    const result = await validate(schema, thisData);
    assertEquals(result.some((error) => error.path === "election_code"), true);
  },
});

Deno.test({
  name: "it should require an election other description for an Other election",
  fn: async () => {
    const thisData = {
      ...perfectForm,
      election_code: "O2026",
    };
    const result = await validate(schema, thisData);
    assertEquals(result.some((error) => error.path === "election_other_description"), true);
  },
});

Deno.test({
  name: "it should require payee organization name",
  fn: async () => {
    const thisData = { ...perfectForm };
    delete (thisData as Partial<typeof perfectForm>).payee_organization_name;
    const result = await validate(schema, thisData);
    assertEquals(result.some((error) => error.path === "payee_organization_name"), true);
  },
});

Deno.test({
  name: "it should only allow category codes 001 through 012",
  fn: async () => {
    const thisData = {
      ...perfectForm,
      category_code: "013",
    };
    const result = await validate(schema, thisData);
    assertEquals(result.some((error) => error.path === "category_code"), true);
  },
});

Deno.test({
  name: "it should not allow the transaction on Form 3X",
  fn: async () => {
    const thisData = {
      ...perfectForm,
      report_type: "F3X",
    };
    const result = await validate(schema, thisData);
    assertEquals(result.some((error) => error.path === "report_type"), true);
  },
});
