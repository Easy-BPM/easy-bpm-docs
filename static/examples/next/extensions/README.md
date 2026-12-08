# Developer Platform tutorial artifacts

These files accompany the `next` Developer Platform documentation. They were derived from EasyBPM master at `6a24eefa1caa40173e02e411c823f72a27fb03bb` and verified against a separately built secured backend, real worker, PostgreSQL, and RabbitMQ.

- `echo-server.mjs`: local synthetic-data HTTP endpoint. Run with Node.js 22+ using `node echo-server.mjs`; it listens on port 18089 and accepts POST `/action` with a 64 KiB tutorial request limit. No requests are persisted.
- `http-action.bpmn`: process key `extension-http-action-fixture`, bundled HTTP Action `net.easybpm.http@1.0.0/request`. Its default endpoint uses Docker Desktop's `host.docker.internal`. Change it to your worker-reachable echo address. Start with `{"variables":{"current":"runtime-value"}}`.
- `jvm-customer.bpmn`: process key `extension-customer-example`, exact trusted Action `org.example.customer@1.0.0/transform`. Build/install the sample provider JAR in backend and worker and enable the JVM runtime before deploying. Start with `{"variables":{}}`.

HTTP outputs are `responseCount=0`, `responseEnabled=false`, `responseEmpty=""`, `responseNull=null`, `responseNested={"items":[0,false,null]}`, and `responseCurrent="runtime-value"`.

JVM outputs include `transformedCustomer={"name":"Ana","items":[0,false,null],"display-label":"Customer: Ana"}`, numeric `amount=17.5`, boolean `enabled=false`, and a generated invocation UUID in `externalIdempotencyKey`.

The downloadable JVM fixture adds diagram coordinates to the upstream executable example for a readable imported canvas. These layout coordinates do not change the runtime configuration, which the Modeler displays read-only.

These examples contain no credentials and perform no production integration. Keep real machine credentials in your application backend, and use references rather than secret values in process definitions.
