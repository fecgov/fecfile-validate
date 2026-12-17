import { assertEquals } from "https://deno.land/std/testing/asserts.ts";
import { validate } from "../dist/index.js";
import { schema as partySchema } from "../dist/PARTY_AC_TRANSFER_MEMO.js";
import { schema as pacSchema } from "../dist/PAC_AC_TRANSFER_MEMO.js";

const perfectPartyMemo: any = {
  report_type: "F3",
  form_type: "SA12",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "PARTY_AC_TRANSFER_MEMO",
  transaction_id: "A12345678",
  back_reference_tran_id_number: "P12345678",
  back_reference_sched_name: "SA12",
  entity_type: "COM",
  contributor_organization_name: "Party Committee Name",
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
  contribution_purpose_descrip: "Authorized Committee Memo: Parent Committee",
  donor_committee_fec_id: "C00987654",
  donor_committee_name: "Party Committee Name",
  memo_code: true,
  memo_text_description: null,
};

const perfectPacMemo: any = {
  ...perfectPartyMemo,
  transaction_type_identifier: "PAC_AC_TRANSFER_MEMO",
  contributor_organization_name: "PAC Committee Name",
  donor_committee_name: "PAC Committee Name",
};

Deno.test({
  name: "PARTY_AC_TRANSFER_MEMO should pass with valid Form 3 data",
  fn: async () => {
    const result = await validate(partySchema, perfectPartyMemo);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "PARTY_AC_TRANSFER_MEMO should fail if missing donor_committee_fec_id",
  fn: async () => {
    const data = { ...perfectPartyMemo };
    delete data.donor_committee_fec_id;
    const result = await validate(partySchema, data);
    assertEquals(result.length > 0, true);
  },
});

Deno.test({
  name: "PARTY_AC_TRANSFER_MEMO should require election_other_description if election_code is Other",
  fn: async () => {
    const data = { ...perfectPartyMemo, election_code: "O2024", election_other_description: null };
    const result = await validate(partySchema, data);
    assertEquals(result.length > 0, true);

    const validOther = { ...data, election_other_description: "Special Primary" };
    const validResult = await validate(partySchema, validOther);
    assertEquals(validResult, []);
  },
});

Deno.test({
  name: "PAC_AC_TRANSFER_MEMO should pass with valid Form 3 data",
  fn: async () => {
    const result = await validate(pacSchema, perfectPacMemo);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "PAC_AC_TRANSFER_MEMO should fail if memo_code is false",
  fn: async () => {
    const data = { ...perfectPacMemo, memo_code: false };
    const result = await validate(pacSchema, data);
    assertEquals(result.length > 0, true);
  },
});
