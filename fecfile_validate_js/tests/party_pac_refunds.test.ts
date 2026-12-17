import { assertEquals } from "https://deno.land/std/testing/asserts.ts";
import { validate } from "../dist/index.js";
import { schema } from "../dist/PARTY_PAC_REFUNDS.js";

const basePacRefundF3 = {
  report_type: "F3",
  form_type: "SB20C",
  filer_committee_id_number: "C00123456",
  transaction_type_identifier: "REFUND_PAC_CONTRIBUTION",
  transaction_id: "B123456789-1234",
  entity_type: "COM",
  payee_organization_name: "Test PAC",
  payee_street_1: "123 Main Street",
  payee_city: "Washington",
  payee_state: "DC",
  payee_zip: "20001",
  expenditure_date: "2026-01-15",
  expenditure_amount: 100,
  aggregation_group: "GENERAL",
  beneficiary_committee_fec_id: "C00654321",
  beneficiary_committee_name: "Test PAC",
  election_code: "P2026",
  election_other_description: null,
  expenditure_purpose_descrip: null,
  category_code: "001",
};

const basePacRefundVoidF3 = {
  ...basePacRefundF3,
  transaction_type_identifier: "REFUND_PAC_CONTRIBUTION_VOID",
  expenditure_amount: -100,
  expenditure_purpose_descrip: "Void",
};

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION passes with valid data and optional purpose",
  fn: async () => {
    const result = await validate(schema, basePacRefundF3);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION allows negative amount",
  fn: async () => {
    const result = await validate(schema, {
      ...basePacRefundF3,
      expenditure_amount: -50,
    });
    assertEquals(result, []);
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION requires form_type SB20C",
  fn: async () => {
    const result = await validate(schema, {
      ...basePacRefundF3,
      form_type: "SB28C",
    });
    assertEquals(
      result.some((error) => error.path === "form_type"),
      true,
    );
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION requires election_code",
  fn: async () => {
    const result = await validate(schema, {
      ...basePacRefundF3,
      election_code: null,
    });
    assertEquals(
      result.some((error) => error.path === "election_code"),
      true,
    );
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION requires election_other_description when election_code is Other",
  fn: async () => {
    const resultNull = await validate(schema, {
      ...basePacRefundF3,
      election_code: "O2026",
      election_other_description: null,
    });
    assertEquals(
      resultNull.some((error) => error.path === "election_other_description"),
      true,
    );

    const resultEmpty = await validate(schema, {
      ...basePacRefundF3,
      election_code: "O2026",
      election_other_description: "",
    });
    assertEquals(
      resultEmpty.some((error) => error.path === "election_other_description"),
      true,
    );

    const resultValid = await validate(schema, {
      ...basePacRefundF3,
      election_code: "O2026",
      election_other_description: "Special Caucus",
    });
    assertEquals(resultValid, []);
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION_VOID passes with negative amount and Void purpose",
  fn: async () => {
    const result = await validate(schema, basePacRefundVoidF3);
    assertEquals(result, []);
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION_VOID rejects non-negative amount",
  fn: async () => {
    const resultPos = await validate(schema, {
      ...basePacRefundVoidF3,
      expenditure_amount: 100,
    });
    assertEquals(
      resultPos.some((error) => error.path === "expenditure_amount"),
      true,
    );

    const resultZero = await validate(schema, {
      ...basePacRefundVoidF3,
      expenditure_amount: 0,
    });
    assertEquals(
      resultZero.some((error) => error.path === "expenditure_amount"),
      true,
    );
  },
});

Deno.test({
  name: "F3 REFUND_PAC_CONTRIBUTION_VOID requires expenditure_purpose_descrip to be 'Void'",
  fn: async () => {
    const resultNull = await validate(schema, {
      ...basePacRefundVoidF3,
      expenditure_purpose_descrip: null,
    });
    assertEquals(
      resultNull.some((error) => error.path === "expenditure_purpose_descrip"),
      true,
    );

    const resultOther = await validate(schema, {
      ...basePacRefundVoidF3,
      expenditure_purpose_descrip: "Custom text",
    });
    assertEquals(
      resultOther.some((error) => error.path === "expenditure_purpose_descrip"),
      true,
    );
  },
});

Deno.test({
  name: "F3 REFUND_PARTY_CONTRIBUTION and VOID require SB20B, election_code, and 'Void' on VOID",
  fn: async () => {
    const basePartyRefundF3 = {
      ...basePacRefundF3,
      form_type: "SB20B",
      transaction_type_identifier: "REFUND_PARTY_CONTRIBUTION",
    };
    assertEquals(await validate(schema, basePartyRefundF3), []);

    assertEquals(
      (
        await validate(schema, { ...basePartyRefundF3, form_type: "SB28B" })
      ).some((e) => e.path === "form_type"),
      true,
    );

    assertEquals(
      (
        await validate(schema, { ...basePartyRefundF3, election_code: null })
      ).some((e) => e.path === "election_code"),
      true,
    );

    const basePartyRefundVoidF3 = {
      ...basePacRefundVoidF3,
      form_type: "SB20B",
      transaction_type_identifier: "REFUND_PARTY_CONTRIBUTION_VOID",
    };
    assertEquals(await validate(schema, basePartyRefundVoidF3), []);

    const resultNull = await validate(schema, {
      ...basePartyRefundVoidF3,
      expenditure_purpose_descrip: null,
    });
    assertEquals(
      resultNull.some((error) => error.path === "expenditure_purpose_descrip"),
      true,
    );

    const resultOther = await validate(schema, {
      ...basePartyRefundVoidF3,
      expenditure_purpose_descrip: "Custom text",
    });
    assertEquals(
      resultOther.some((error) => error.path === "expenditure_purpose_descrip"),
      true,
    );
  },
});

Deno.test({
  name: "F3X and F3P use SB28C/SB28B, optional election/purpose on non-VOID, and 'Void' on VOID",
  fn: async () => {
    for (const reportType of ["F3X", "F3P"]) {
      const pacRefund = {
        ...basePacRefundF3,
        report_type: reportType,
        form_type: "SB28C",
        election_code: null,
        election_other_description: null,
        expenditure_purpose_descrip: null,
      };
      assertEquals(await validate(schema, pacRefund), []);

      const pacVoid = {
        ...pacRefund,
        transaction_type_identifier: "REFUND_PAC_CONTRIBUTION_VOID",
        expenditure_amount: -100,
        expenditure_purpose_descrip: "Void",
      };
      assertEquals(await validate(schema, pacVoid), []);

      assertEquals(
        (
          await validate(schema, {
            ...pacVoid,
            expenditure_purpose_descrip: null,
          })
        ).some((e) => e.path === "expenditure_purpose_descrip"),
        true,
      );

      assertEquals(
        (
          await validate(schema, {
            ...pacVoid,
            expenditure_purpose_descrip: "Custom reason",
          })
        ).some((e) => e.path === "expenditure_purpose_descrip"),
        true,
      );

      assertEquals(
        (await validate(schema, { ...pacRefund, form_type: "SB20C" })).some(
          (e) => e.path === "form_type",
        ),
        true,
      );

      const partyRefund = {
        ...pacRefund,
        form_type: "SB28B",
        transaction_type_identifier: "REFUND_PARTY_CONTRIBUTION",
      };
      assertEquals(await validate(schema, partyRefund), []);

      const partyVoid = {
        ...pacVoid,
        form_type: "SB28B",
        transaction_type_identifier: "REFUND_PARTY_CONTRIBUTION_VOID",
      };
      assertEquals(await validate(schema, partyVoid), []);

      assertEquals(
        (
          await validate(schema, {
            ...partyVoid,
            expenditure_purpose_descrip: null,
          })
        ).some((e) => e.path === "expenditure_purpose_descrip"),
        true,
      );

      assertEquals(
        (await validate(schema, { ...partyRefund, form_type: "SB20B" })).some(
          (e) => e.path === "form_type",
        ),
        true,
      );
    }
  },
});
