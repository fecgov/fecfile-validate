import { assertEquals } from 'https://deno.land/std/testing/asserts.ts';
import { validate } from '../dist/index.js';
import { schema as f6Schema } from '../dist/F6.js';

const perfectForm_F6: Record<string, unknown> = {
  form_type: 'F6A',
  filer_committee_id_number: 'C00123456',
  original_amendment_date: '2012-07-29',
  committee_name: 'Friends of Pat',
  street_1: '123 Sycamore St',
  street_2: '',
  city: 'Anytown',
  state: 'FL',
  zip: '33034',
  candidate_id_number: 'H98765431',
  candidate_last_name: 'Smith',
  candidate_first_name: 'Pat',
  candidate_middle_name: 'A',
  candidate_prefix: 'Dr.',
  candidate_suffix: 'Jr.',
  candidate_office: 'H',
  candidate_state: 'FL',
  candidate_district: '35',
  treasurer_last_name: 'Doe',
  treasurer_first_name: 'Jane',
  treasurer_middle_name: 'A',
  treasurer_prefix: 'Ms.',
  treasurer_suffix: 'Jr.',
  date_signed: '2012-08-20',
};

Deno.test({
  name: 'it should pass with perfect data',
  fn: async () => {
    const result = await validate(f6Schema, perfectForm_F6);
    assertEquals(result, []);
  },
});

// Required fields

for (const field of [
  'form_type',
  'filer_committee_id_number',
  'committee_name',
  'candidate_last_name',
  'candidate_first_name',
  'treasurer_last_name',
  'treasurer_first_name',
  'date_signed',
]) {
  Deno.test({
    name: `${field} is required`,
    fn: async () => {
      const thisData = { ...perfectForm_F6 };
      delete thisData[field];

      const result = await validate(f6Schema, thisData);

      assertEquals(result[0].keyword, 'required');
      assertEquals(result[0].path, field);
      assertEquals(result[0].params.missingProperty, field);
    },
  });
}

// Recommended fields

Deno.test({
  name: 'it should pass without recommended fields',
  fn: async () => {
    const thisData = { ...perfectForm_F6 };

    delete thisData.street_1;
    delete thisData.city;
    delete thisData.state;
    delete thisData.zip;

    const result = await validate(f6Schema, thisData);

    assertEquals(result, []);
  },
});

// Form type

Deno.test({
  name: 'form_type should allow valid printable ASCII characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      form_type: 'F6N',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result, []);
  },
});

Deno.test({
  name: 'form_type should allow up to 8 characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      form_type: '12345678',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result, []);
  },
});

Deno.test({
  name: 'form_type should not exceed 8 characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      form_type: '123456789',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result[0].path, 'form_type');
    assertEquals(result[0].keyword, 'maxLength');
    assertEquals(result[0].message, 'must NOT have more than 8 characters');
  },
});

Deno.test({
  name: 'form_type should only allow printable ASCII characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      form_type: 'F6Né',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result[0].path, 'form_type');
    assertEquals(result[0].keyword, 'pattern');
  },
});

// Filer committee ID

Deno.test({
  name: 'filer_committee_id_number should allow up to 9 characters',
  fn: async () => {
    const result = await validate(f6Schema, {
      ...perfectForm_F6,
      filer_committee_id_number: 'C00123456',
    });

    assertEquals(result, []);
  },
});

Deno.test({
  name: 'filer_committee_id_number should not exceed 9 characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      filer_committee_id_number: 'C001234567',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result[0].path, 'filer_committee_id_number');
    assertEquals(result[0].keyword, 'maxLength');
    assertEquals(result[0].message, 'must NOT have more than 9 characters');
  },
});

// Date signed

Deno.test({
  name: "date_signed should not be ''",
  fn: async () => {
    const thisData = { ...perfectForm_F6, ...{ date_signed: "" } };
    const result = await validate(f6Schema, thisData);
    assertEquals(result[0].path, "date_signed");
    assertEquals(result[0].keyword, "minLength");
    assertEquals(result[0].message, "must NOT have fewer than 10 characters");
  },
});

Deno.test({
  name: "date_signed is required",
  fn: async () => {
    const thisData = { ...perfectForm_F6 };
    delete thisData.date_signed;
    const result = await validate(f6Schema, thisData);
    assertEquals(result[0].keyword, "required");
    assertEquals(result[0].path, "date_signed");
    assertEquals(result[0].params.missingProperty, "date_signed");
  },
});

// Original amendment date

Deno.test({
  name: "F6A original_amendment_date should not be ''",
  fn: async () => {
    const thisData = { ...perfectForm_F6, ...{ original_amendment_date: "" } };
    const result = await validate(f6Schema, thisData);
    assertEquals(result[0].path, "original_amendment_date");
    assertEquals(result[0].keyword, "minLength");
    assertEquals(result[0].message, "must NOT have fewer than 10 characters");
  },
});

Deno.test({
  name: "F6A original_amendment_date is required",
  fn: async () => {
    const thisData = { ...perfectForm_F6 };
    delete thisData.date_signed;
    const result = await validate(f6Schema, thisData);
    assertEquals(result[0].keyword, "required");
    assertEquals(result[0].path, "date_signed");
    assertEquals(result[0].params.missingProperty, "date_signed");
  },
});

// Candidate district

Deno.test({
  name: 'candidate_district should only contain numeric characters',
  fn: async () => {
    const result = await validate(f6Schema, {
      ...perfectForm_F6,
      candidate_district: 'AB',
    });

    assertEquals(result[0].path, 'candidate_district');
    assertEquals(result[0].keyword, 'pattern');
  },
});

Deno.test({
  name: 'candidate_district should not exceed 2 characters',
  fn: async () => {
    const result = await validate(f6Schema, {
      ...perfectForm_F6,
      candidate_district: '123',
    });

    assertEquals(result[0].path, 'candidate_district');
    assertEquals(result[0].keyword, 'maxLength');
  },
});

// Field lengths

const fieldMaxLengths: Record<string, number> = {
  committee_name: 200,
  street_1: 34,
  street_2: 34,
  city: 30,
  state: 2,
  zip: 9,
  candidate_id_number: 9,
  candidate_last_name: 30,
  candidate_first_name: 20,
  candidate_middle_name: 20,
  candidate_prefix: 10,
  candidate_suffix: 10,
  candidate_office: 1,
  candidate_state: 2,
  treasurer_last_name: 30,
  treasurer_first_name: 20,
  treasurer_middle_name: 20,
  treasurer_prefix: 10,
  treasurer_suffix: 10,
};

for (const [field, maxLength] of Object.entries(fieldMaxLengths)) {
  Deno.test({
    name: `${field} should not exceed ${maxLength} characters`,
    fn: async () => {
      const thisData = {
        ...perfectForm_F6,
        [field]: 'A'.repeat(maxLength + 1),
      };

      const result = await validate(f6Schema, thisData);

      assertEquals(result[0].path, field);
      assertEquals(result[0].keyword, 'maxLength');
      assertEquals(result[0].message, `must NOT have more than ${maxLength} characters`);
    },
  });
}

// ASCII character restrictions

Deno.test({
  name: 'committee_name should allow special characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      committee_name:
        ' , !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result, []);
  },
});

Deno.test({
  name: 'committee_name should not allow non-ASCII characters',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      committee_name: 'Friends of Pat é',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result[0].path, 'committee_name');
    assertEquals(result[0].keyword, 'pattern');
  },
});

// Additional properties

Deno.test({
  name: 'it should fail with additional properties',
  fn: async () => {
    const thisData = {
      ...perfectForm_F6,
      unexpected_field: 'unexpected',
    };

    const result = await validate(f6Schema, thisData);

    assertEquals(result[0].keyword, 'additionalProperties');
  },
});

// Partial validation

Deno.test({
  name: 'it should pass with perfect partial data',
  fn: async () => {
    const thisData = { ...perfectForm_F6 };
    const fieldsToValidate = ['form_type'];

    delete thisData.date_signed;

    const result = await validate(f6Schema, thisData, fieldsToValidate);

    assertEquals(result, []);
  },
});

Deno.test({
  name: 'it should fail without form_type during partial validation',
  fn: async () => {
    const thisData = { ...perfectForm_F6 };
    const fieldsToValidate = ['form_type'];

    delete thisData.form_type;

    const result = await validate(f6Schema, thisData, fieldsToValidate);

    assertEquals(result[0].keyword, 'required');
    assertEquals(result[0].path, 'form_type');
    assertEquals(result[0].params.missingProperty, 'form_type');
  },
});
