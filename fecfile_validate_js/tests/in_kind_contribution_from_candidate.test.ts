import { assertEquals } from "https://deno.land/std/testing/asserts.ts";
import { validate } from "../dist/index.js";
import { schema as candidateReceiptSchema } from "../dist/IN_KIND_CONTRIBUTION_FROM_CANDIDATE.js";
import { schema as candidateOutSchema } from "../dist/IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE.js";

const candidateReceipt: any = {
  report_type: "F3",
  form_type: "SA11D",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "IN_KIND_CONTRIBUTION_FROM_CANDIDATE",
  transaction_id: "A123456789",
  entity_type: "CAN",
  contributor_street_1: "123 Main Street",
  contributor_city: "Anytown",
  contributor_state: "VA",
  contributor_zip: "22314",
  contribution_date: "2024-01-15",
  contribution_amount: 100,
  contribution_aggregate: 100,
  aggregation_group: "GENERAL",
  donor_candidate_fec_id: "H8VA01010",
  donor_candidate_last_name: "Smith",
  donor_candidate_first_name: "Alex",
  donor_candidate_office: "H",
  donor_candidate_state: "VA",
  donor_candidate_district: "01",
  election_code: "P2024",
};

const candidateOut: any = {
  report_type: "F3",
  form_type: "SB17",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE",
  back_reference_tran_id_number: "A123456789",
  back_reference_sched_name: "SA11D",
  transaction_id: "B123456789",
  entity_type: "CAN",
  payee_street_1: "123 Main Street",
  payee_city: "Anytown",
  payee_state: "VA",
  payee_zip: "22314",
  expenditure_date: "2024-01-15",
  expenditure_amount: 100,
  aggregate_amount: 100,
  aggregation_group: "GENERAL_DISBURSEMENT",
  expenditure_purpose_descrip: "Candidate In-kind: In-kind contribution (See below)",
  beneficiary_candidate_fec_id: "H8VA01010",
  beneficiary_candidate_last_name: "Smith",
  beneficiary_candidate_first_name: "Alex",
  beneficiary_candidate_office: "H",
  beneficiary_candidate_state: "VA",
  beneficiary_candidate_district: "01",
  election_code: "P2024",
};

Deno.test("validates an in-kind contribution from a candidate", async () => {
  assertEquals(await validate(candidateReceiptSchema, candidateReceipt), []);
  assertEquals(
    (await validate(candidateReceiptSchema, { ...candidateReceipt, transaction_type_identifier: "CONTRIBUTION_FROM_CANDIDATE" })).length > 0,
    true,
  );
});

Deno.test("validates the candidate contribution's Form 3 in-kind out transaction", async () => {
  assertEquals(await validate(candidateOutSchema, candidateOut), []);
  assertEquals(
    (await validate(candidateOutSchema, { ...candidateOut, transaction_type_identifier: "IN_KIND_OUT" })).length > 0,
    true,
  );
});
