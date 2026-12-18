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
  contributor_first_name: "Alex",
  contributor_last_name: "Smith",
  contributor_middle_name: null,
  contributor_prefix: null,
  contributor_suffix: null,
  contributor_street_1: "123 Main Street",
  contributor_city: "Anytown",
  contributor_state: "VA",
  contributor_zip: "22314",
  contribution_date: "2024-01-15",
  contribution_amount: 100,
  contribution_aggregate: 100,
  contribution_purpose_descrip: "Candidate In-kind: Dinner event",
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
  payee_last_name: "Smith",
  payee_first_name: "Alex",
  payee_street_1: "123 Main Street",
  payee_city: "Anytown",
  payee_state: "VA",
  payee_zip: "22314",
  expenditure_date: "2024-01-15",
  expenditure_amount: 100,
  aggregation_group: "GENERAL_DISBURSEMENT",
  expenditure_purpose_descrip: "Candidate In-kind: Dinner event (See below)",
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
    (
      await validate(candidateReceiptSchema, {
        ...candidateReceipt,
        transaction_type_identifier: "CONTRIBUTION_FROM_CANDIDATE",
      })
    ).length > 0,
    true,
  );
});

Deno.test(
  "validates the candidate contribution's Form 3 in-kind out transaction",
  async () => {
    assertEquals(await validate(candidateOutSchema, candidateOut), []);
    assertEquals(
      (
        await validate(candidateOutSchema, {
          ...candidateOut,
          transaction_type_identifier: "IN_KIND_OUT",
        })
      ).length > 0,
      true,
    );
  },
);

Deno.test(
  "requires candidate contributor names, election code, and Candidate In-kind purpose text",
  async () => {
    const { contributor_first_name: _firstName, ...missingFirstName } =
      candidateReceipt;
    assertEquals(
      (await validate(candidateReceiptSchema, missingFirstName)).some(
        (error) => error.path === "contributor_first_name",
      ),
      true,
    );

    const { contributor_last_name: _lastName, ...missingLastName } =
      candidateReceipt;
    assertEquals(
      (await validate(candidateReceiptSchema, missingLastName)).some(
        (error) => error.path === "contributor_last_name",
      ),
      true,
    );

    const { election_code: _electionCode, ...missingElectionCode } =
      candidateReceipt;
    assertEquals(
      (await validate(candidateReceiptSchema, missingElectionCode)).some(
        (error) => error.path === "election_code",
      ),
      true,
    );

    assertEquals(
      (
        await validate(candidateReceiptSchema, {
          ...candidateReceipt,
          contribution_purpose_descrip: "Dinner event",
        })
      ).some((error) => error.path === "contribution_purpose_descrip"),
      true,
    );
  },
);

Deno.test(
  "validates optional candidate contributor name fields when provided",
  async () => {
    const invalidNames = {
      contributor_middle_name: "M".repeat(21),
      contributor_prefix: "P".repeat(11),
      contributor_suffix: "S".repeat(11),
    };
    for (const [field, value] of Object.entries(invalidNames)) {
      assertEquals(
        (
          await validate(candidateReceiptSchema, {
            ...candidateReceipt,
            [field]: value,
          })
        ).some((error) => error.path === field),
        true,
      );
    }
  },
);

Deno.test(
  "requires employer and occupation only when candidate aggregate exceeds $200",
  async () => {
    assertEquals(await validate(candidateReceiptSchema, candidateReceipt), []);
    const aboveThreshold = {
      ...candidateReceipt,
      contribution_aggregate: 200.01,
    };
    const missingDisclosureErrors = await validate(
      candidateReceiptSchema,
      aboveThreshold,
    );
    assertEquals(
      missingDisclosureErrors.some(
        (error) => error.path === "contributor_employer",
      ),
      true,
    );
    assertEquals(
      missingDisclosureErrors.some(
        (error) => error.path === "contributor_occupation",
      ),
      true,
    );
    assertEquals(
      await validate(candidateReceiptSchema, {
        ...aboveThreshold,
        contributor_employer: "Acme",
        contributor_occupation: "Engineer",
      }),
      [],
    );
  },
);

Deno.test(
  "candidate out requires non-empty beneficiary names and an itemization suffix",
  async () => {
    assertEquals(
      await validate(candidateOutSchema, {
        ...candidateOut,
        expenditure_purpose_descrip:
          "Candidate In-kind: Dinner event (Memo entries do not meet itemization threshold)",
      }),
      [],
    );

    assertEquals(
      (
        await validate(candidateOutSchema, {
          ...candidateOut,
          beneficiary_candidate_first_name: "",
        })
      ).some((error) => error.path === "beneficiary_candidate_first_name"),
      true,
    );

    const {
      beneficiary_candidate_first_name: _firstName,
      ...missingFirstName
    } = candidateOut;
    assertEquals(
      (await validate(candidateOutSchema, missingFirstName)).some(
        (error) => error.path === "beneficiary_candidate_first_name",
      ),
      true,
    );

    const { beneficiary_candidate_last_name: _lastName, ...missingLastName } =
      candidateOut;
    assertEquals(
      (await validate(candidateOutSchema, missingLastName)).some(
        (error) => error.path === "beneficiary_candidate_last_name",
      ),
      true,
    );

    assertEquals(
      (
        await validate(candidateOutSchema, {
          ...candidateOut,
          expenditure_purpose_descrip: "Candidate In-kind: Dinner event",
        })
      ).some((error) => error.path === "expenditure_purpose_descrip"),
      true,
    );
  },
);

Deno.test(
  "candidate in-kind out requires non-empty payee first and last names",
  async () => {
    const { payee_first_name: _firstName, ...missingFirstName } = candidateOut;
    assertEquals(
      (await validate(candidateOutSchema, missingFirstName)).some(
        (error) => error.path === "payee_first_name",
      ),
      true,
    );
    assertEquals(
      (
        await validate(candidateOutSchema, {
          ...candidateOut,
          payee_first_name: "",
        })
      ).some((error) => error.path === "payee_first_name"),
      true,
    );

    const { payee_last_name: _lastName, ...missingLastName } = candidateOut;
    assertEquals(
      (await validate(candidateOutSchema, missingLastName)).some(
        (error) => error.path === "payee_last_name",
      ),
      true,
    );
    assertEquals(
      (
        await validate(candidateOutSchema, {
          ...candidateOut,
          payee_last_name: "",
        })
      ).some((error) => error.path === "payee_last_name"),
      true,
    );
  },
);
