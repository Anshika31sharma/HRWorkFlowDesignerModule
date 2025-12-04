import { NextResponse } from "next/server";

const automations = [
  { id: "send_email", label: "Send Email", params: ["to", "subject", "body"] },
  { id: "generate_doc", label: "Generate Document", params: ["template", "recipient"] },
  { id: "add_to_hris", label: "Add to HRIS", params: ["employee_id", "department"] },
  { id: "send_notification", label: "Send Notification", params: ["recipient", "message"] },
  { id: "create_task", label: "Create Task", params: ["title", "assignee"] }
];

export async function GET() {
  return NextResponse.json(automations);
}

