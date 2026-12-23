import { CodeBlock } from "@/components/code-block";
import { CopyField } from "@/components/copy-field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { GcpConnectionInfo } from "@/lib/api-models";

import { fillProjectId } from "./gcp-schema";

const CONSOLE_IAM_URL = "https://console.cloud.google.com/iam-admin/iam";

function ConsoleSteps() {
  return (
    <ol className="list-decimal space-y-space-xs pl-space-lg font-body-sm text-body-sm text-on-surface-variant">
      <li>
        Open{" "}
        <a
          href={CONSOLE_IAM_URL}
          target="_blank"
          rel="noreferrer"
          className="text-primary-fixed-dim hover:underline"
        >
          IAM &amp; Admin &gt; IAM
        </a>{" "}
        and select your project.
      </li>
      <li>Click Grant access.</li>
      <li>Paste the service account above under New principals.</li>
      <li>Under Role, choose Logging &gt; Logs Viewer.</li>
      <li>Click Save.</li>
    </ol>
  );
}

type GrantInstructionsProps = Readonly<{ info: GcpConnectionInfo; projectId: string }>;

/** What to grant, and three ways to do it. */
export function GrantInstructions({ info, projectId }: GrantInstructionsProps) {
  return (
    <div className="flex flex-col gap-space-md">
      <CopyField label="Service account" value={info.service_account_email} />
      <CopyField label="Role" value={info.role} />
      <Tabs defaultValue="console">
        <TabsList>
          <TabsTrigger value="console">Console</TabsTrigger>
          <TabsTrigger value="gcloud">gcloud</TabsTrigger>
          <TabsTrigger value="terraform">Terraform</TabsTrigger>
        </TabsList>
        <TabsContent value="console" className="pt-space-xs">
          <ConsoleSteps />
        </TabsContent>
        <TabsContent value="gcloud">
          <CodeBlock label="gcloud command" code={fillProjectId(info.gcloud_command, projectId)} />
        </TabsContent>
        <TabsContent value="terraform">
          <CodeBlock
            label="Terraform snippet"
            code={fillProjectId(info.terraform_snippet, projectId)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
