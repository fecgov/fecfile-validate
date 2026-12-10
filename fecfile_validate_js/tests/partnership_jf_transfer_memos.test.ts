import { assertEquals } from "https://deno.land/std/testing/asserts.ts";
import { validate } from "../dist/index.js";
import { schema as partnershipSchema } from "../dist/PARTNERSHIP_JF_TRANSFER_MEMO.js";
import { schema as attributionSchema } from "../dist/PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO.js";

const perfectPartnershipMemo: any = {
  report_type: "F3",
  form_type: "SA12",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "PARTNERSHIP_JF_TRANSFER_MEMO",
  transaction_id: "A12345678",
  back_reference_tran_id_number: "P12345678",
  back_reference_sched_name: "SA12",
  entity_type: "ORG",
  contributor_organization_name: "Smith Partners LLP",
  contributor_street_1: "123 Main Street",
  contributor_street_2: null,
  contributor_city: "Washington",
  contributor_state: "DC",
  contributor_zip: "20001",
  election_code: "P2024",
  election_other_description: null,
  contribution_date: "2024-05-10",
  contribution_amount: 1500,
  contribution_aggregate: 1500,
  aggregation_group: "GENERAL",
  contribution_purpose_descrip:
    "Partnership attributions do not meet itemization threshold.",
  memo_code: true,
  memo_text_description: null,
};

const perfectAttributionMemo: any = {
  report_type: "F3",
  form_type: "SA12",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO",
  transaction_id: "A12345679",
  back_reference_tran_id_number: "A12345678",
  back_reference_sched_name: "SA12",
  entity_type: "IND",
  contributor_last_name: "Smith",
  contributor_first_name: "Jane",
  contributor_middle_name: null,
  contributor_prefix: null,
  contributor_suffix: null,
  contributor_street_1: "456 Oak Ave",
  contributor_street_2: null,
  contributor_city: "Washington",
  contributor_state: "DC",
  contributor_zip: "20002",
  election_code: "P2024",
  election_other_description: null,
  contribution_date: "2024-05-10",
  contribution_amount: 500,
  contribution_aggregate: 500,
  aggregation_group: "GENERAL",
  contribution_purpose_descrip:
    "JF Memo: Parent Committee (Partnership Attribution)",
  contributor_employer: "Smith Partners LLP",
  contributor_occupation: "Partner",
  memo_code: true,
  memo_text_description: null,
};

Deno.test({
  name: "PARTNERSHIP_JF_TRANSFER_MEMO should pass with valid Form 3 data (no itemized children)",
  fn: async () => {
    const result = await validate(partnershipSchema, perfectPartnershipMemo);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_JF_TRANSFER_MEMO should pass with itemized children purpose description on Form 3",
  fn: async () => {
    const data = {
      ...perfectPartnershipMemo,
      contribution_purpose_descrip: "See Partnership Attribution(s) below",
    };
    const result = await validate(partnershipSchema, data);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_JF_TRANSFER_MEMO should reject JF Memo prefix on Form 3 and accept it on Form 3X",
  fn: async () => {
    const prefixedOnF3 = {
      ...perfectPartnershipMemo,
      contribution_purpose_descrip:
        "JF Memo: Parent Committee (See Partnership Attribution(s) below)",
    };
    const f3Result = await validate(partnershipSchema, prefixedOnF3);
    assertEquals(f3Result.length > 0, true);

    const prefixedOnF3X = {
      ...prefixedOnF3,
      report_type: "F3X",
      election_code: null,
    };
    const f3xResult = await validate(partnershipSchema, prefixedOnF3X);
    assertEquals(f3xResult, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_JF_TRANSFER_MEMO should require election_code on Form 3 and allow null on Form 3X",
  fn: async () => {
    const missingOnF3 = { ...perfectPartnershipMemo, election_code: null };
    const f3Result = await validate(partnershipSchema, missingOnF3);
    assertEquals(f3Result.length > 0, true);

    const missingOnF3X = {
      ...perfectPartnershipMemo,
      report_type: "F3X",
      election_code: null,
      contribution_purpose_descrip:
        "JF Memo: Parent Committee (Partnership attributions do not meet itemization threshold)",
    };
    const f3xResult = await validate(partnershipSchema, missingOnF3X);
    assertEquals(f3xResult, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_JF_TRANSFER_MEMO should require election_other_description if election_code is Other",
  fn: async () => {
    const data = {
      ...perfectPartnershipMemo,
      election_code: "O2024",
      election_other_description: null,
    };
    const result = await validate(partnershipSchema, data);
    assertEquals(result.length > 0, true);

    const validOther = { ...data, election_other_description: "Special Election" };
    const validResult = await validate(partnershipSchema, validOther);
    assertEquals(validResult, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_JF_TRANSFER_MEMO should allow negative contribution_amount",
  fn: async () => {
    const data = { ...perfectPartnershipMemo, contribution_amount: -250 };
    const result = await validate(partnershipSchema, data);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO should pass with valid Form 3 data",
  fn: async () => {
    const result = await validate(attributionSchema, perfectAttributionMemo);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO should require election_code on Form 3 and allow null on Form 3X",
  fn: async () => {
    const missingOnF3 = { ...perfectAttributionMemo, election_code: null };
    const f3Result = await validate(attributionSchema, missingOnF3);
    assertEquals(f3Result.length > 0, true);

    const missingOnF3X = {
      ...perfectAttributionMemo,
      report_type: "F3X",
      election_code: null,
    };
    const f3xResult = await validate(attributionSchema, missingOnF3X);
    assertEquals(f3xResult, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO should require election_other_description if election_code is Other",
  fn: async () => {
    const data = {
      ...perfectAttributionMemo,
      election_code: "O2024",
      election_other_description: null,
    };
    const result = await validate(attributionSchema, data);
    assertEquals(result.length > 0, true);

    const validOther = { ...data, election_other_description: "Special Election" };
    const validResult = await validate(attributionSchema, validOther);
    assertEquals(validResult, []);
  },
});

Deno.test({
  name: "PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO should require employer and occupation when aggregate > 200",
  fn: async () => {
    const missingEmployer = {
      ...perfectAttributionMemo,
      contributor_employer: null,
      contributor_occupation: null,
    };
    const result = await validate(attributionSchema, missingEmployer);
    assertEquals(result.length > 0, true);

    const underThreshold = {
      ...missingEmployer,
      contribution_amount: 150,
      contribution_aggregate: 200,
    };
    const underResult = await validate(attributionSchema, underThreshold);
    assertEquals(underResult, []);
  },
});
