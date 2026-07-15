import { Helmet } from 'react-helmet-async';
// sections
import { ApprovalWorkflowView } from 'src/sections/approval-workflow';

// ----------------------------------------------------------------------

export default function ApprovalWorkflowPage() {
  return (
    <>
      <Helmet>
        <title> Dashboard: Approval Workflow</title>
      </Helmet>

      <ApprovalWorkflowView />
    </>
  );
}
