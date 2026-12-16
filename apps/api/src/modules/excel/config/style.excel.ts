import { applicationsColumns, participantDetailsColumns } from './columns.excel';

/* [first column, last column, background], 1-based within each column list */
type ColumnFill = [number, number, string];

const HEADER_COLOR = '272163'; // dark blue
const PARTICIPANT_DETAILS_HEADER_COLOR = '0E6655'; // dark teal, readable under white text

const applicationsFills: ColumnFill[] = [
  [1, 1, 'ffe380'], // id
  [2, 14, 'FFFDDB'], // personal informations
  [15, 20, 'E4FFDE'], // education
  [21, 26, '8ecaff'], // motivations
  [27, 29, 'DAEAF6'], // files
  [30, 31, 'ffe380'], // status
  [32, applicationsColumns.length, 'c6875e'], // team
];

const participantDetailsFills: ColumnFill[] = [
  [1, 14, 'E4FFDE'], // medical information
  [15, 18, '8ecaff'], // logistics
  [19, 21, 'fcccac'], // activities
  [22, 25, 'DAEAF6'], // files
  [26, 26, 'ffe380'], // status
  [27, participantDetailsColumns.length, 'EBDEF0'], // review
];

const solidFill = (color: string) => ({
  type: 'pattern',
  pattern: 'solid',
  bgColor: { argb: color },
  fgColor: { argb: color },
});

const fillColumns = (sheet, fills: ColumnFill[], offset = 0) => {
  for (const [first, last, color] of fills) {
    for (let i = first; i <= last; i++) {
      sheet.getColumn(offset + i).fill = solidFill(color);
    }
  }
};

const styleHeader = (sheet) => {
  sheet.getRow(1).height = 70;
  sheet.getRow(1).font = {
    size: 11.5,
    bold: true,
    color: { argb: 'FFFFFF' },
  };
  sheet.getRow(1).fill = solidFill(HEADER_COLOR);
  sheet.getRow(1).alignment = {
    vertical: 'middle',
    horizontal: 'center',
    wrapText: true,
  };
  sheet.getRow(1).border = {
    top: { style: 'thin', color: { argb: 'FFFFFF' } },
    left: { style: 'thin', color: { argb: 'FFFFFF' } },
    bottom: { style: 'thin', color: { argb: 'FFFFFF' } },
    right: { style: 'thin', color: { argb: 'FFFFFF' } },
  };
};

export const styleApplicationsSheet = (sheet) => {
  fillColumns(sheet, applicationsFills);
  styleHeader(sheet);
};

export const styleParticipantDetailsSheet = (sheet) => {
  const offset = applicationsColumns.length;

  fillColumns(sheet, applicationsFills);
  fillColumns(sheet, participantDetailsFills, offset);
  styleHeader(sheet);

  for (let i = 1; i <= participantDetailsColumns.length; i++) {
    sheet.getRow(1).getCell(offset + i).fill = solidFill(PARTICIPANT_DETAILS_HEADER_COLOR);
  }
};
