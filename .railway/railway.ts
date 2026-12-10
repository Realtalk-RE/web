import { defineRailway, github, project, service } from 'railway/iac';

export const partial = 'realtalk-web';

const web = (name: string, { branch, domains }: { branch: string; domains?: string[] }) =>
	service(name, {
		source: github('Realtalk-RE/web', { branch, checkSuites: false }),
		build: {
			builder: 'DOCKERFILE',
			dockerfilePath: 'Dockerfile',
			watchPatterns: ['**']
		},
		start: 'node build',
		healthcheck: '/',
		healthcheckTimeout: 60,
		deploy: {
			restartPolicyType: 'ON_FAILURE',
			restartPolicyMaxRetries: 10
		},
		replicas: { 'us-east4-eqdc4a': 1 },
		domains
	});

export default defineRailway(() =>
	project('Real Talk | Better Guests', {
		variables: { managed: false },
		resources: [
			web('Web | realtalk', {
				branch: 'main',
				domains: ['realtalkrealestate.com', 'www.realtalkrealestate.com']
			}),
			web('Web | davids', { branch: 'david/edits' })
		]
	})
);
